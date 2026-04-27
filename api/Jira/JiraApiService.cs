using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using api.Data;
using api.Jira.Dtos;
using Microsoft.EntityFrameworkCore;

namespace api.Jira;

public class JiraApiService(AppDbContext db)
{
    // ── Config ───────────────────────────────────────────────────────────────

    public Task<JiraConfig?> GetConfigAsync() =>
        db.JiraConfigs.FirstOrDefaultAsync(c => c.Id == 1);

    // ── Test connection ───────────────────────────────────────────────────────

    public async Task<TestConnectionResponse> TestAsync()
    {
        var config = await GetConfigAsync();
        if (config is null || string.IsNullOrWhiteSpace(config.ApiToken))
            return new TestConnectionResponse(false, "No configuration saved.");

        try
        {
            using var client = BuildClient(config);
            var resp = await client.GetAsync($"{config.ServerUrl}/rest/api/3/myself");

            if (!resp.IsSuccessStatusCode)
                return new TestConnectionResponse(false,
                    $"Jira returned {(int)resp.StatusCode}. Check your credentials.");

            var json = await resp.Content.ReadFromJsonAsync<JsonElement>();
            var name = json.TryGetProperty("displayName", out var dn) ? dn.GetString() : "unknown";
            return new TestConnectionResponse(true, $"Connected as {name}.");
        }
        catch (Exception ex)
        {
            return new TestConnectionResponse(false, $"Connection failed: {ex.Message}");
        }
    }

    // ── Fetch epics ───────────────────────────────────────────────────────────

    public async Task<List<JiraEpicDto>> GetEpicsAsync()
    {
        var config = await GetConfigAsync();
        if (config is null || string.IsNullOrWhiteSpace(config.ApiToken))
            return [];

        using var client = BuildClient(config);

        // 1. Fetch open epics
        // var epicUrl = $"{config.ServerUrl}/rest/api/3/search/jql" +
        //               $"?jql=project={Uri.EscapeDataString(config.ProjectKey)}" +
        //               " AND issuetype=Epic AND statusCategory != Done" +
        //               "&fields=summary,status,priority,assignee,duedate,labels,description" +
        //               "&maxResults=50&orderBy=-created";

        var epicUrl = $"{config.ServerUrl}/rest/api/3/search/jql" +
                      $"?jql=issuetype=Epic AND statusCategory != Done" +
                      "&fields=summary,status,priority,assignee,duedate,labels,description" +
                      "&maxResults=50&orderBy=-created";

        var epicResp = await client.GetAsync(epicUrl);
        epicResp.EnsureSuccessStatusCode();

        var epicJson  = await epicResp.Content.ReadFromJsonAsync<JsonElement>();
        var issues    = epicJson.GetProperty("issues").EnumerateArray().ToList();
        if (issues.Count == 0) return [];

        // 2. Fetch child-issue counts in one bulk query
        var keys = string.Join(",", issues.Select(i => i.GetProperty("key").GetString()));
        var counts = await FetchStoryCountsAsync(client, config, keys);

        // 3. Map to DTOs
        return issues.Select(issue =>
        {
            var key    = issue.GetProperty("key").GetString()!;
            var fields = issue.GetProperty("fields");
            var (done, total) = counts.TryGetValue(key, out var c) ? c : (0, 0);
            return MapEpic(key, fields, done, total);
        }).ToList();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private async Task<Dictionary<string, (int Done, int Total)>> FetchStoryCountsAsync(
        HttpClient client, JiraConfig config, string epicKeys)
    {
        var counts = new Dictionary<string, (int, int)>();

        // Try next-gen (parent) and classic (Epic Link) in one query
        var jql = $"project={Uri.EscapeDataString(config.ProjectKey)}" +
                  " AND issuetype in (Story,Task,Bug,Subtask)" +
                  $" AND (parent in ({epicKeys}) OR \"Epic Link\" in ({epicKeys}))";

        var url  = $"{config.ServerUrl}/rest/api/3/search" +
                   $"?jql={Uri.EscapeDataString(jql)}" +
                   "&fields=status,parent,customfield_10014&maxResults=500";

        var resp = await client.GetAsync(url);
        if (!resp.IsSuccessStatusCode) return counts;

        var json = await resp.Content.ReadFromJsonAsync<JsonElement>();
        foreach (var child in json.GetProperty("issues").EnumerateArray())
        {
            var parentKey = ResolveParentKey(child.GetProperty("fields"));
            if (parentKey is null) continue;

            var isDone = child.GetProperty("fields")
                              .GetProperty("status")
                              .TryGetProperty("statusCategory", out var cat) &&
                         cat.TryGetProperty("key", out var catKey) &&
                         catKey.GetString() == "done";

            if (!counts.ContainsKey(parentKey)) counts[parentKey] = (0, 0);
            var (d, t) = counts[parentKey];
            counts[parentKey] = (isDone ? d + 1 : d, t + 1);
        }

        return counts;
    }

    private static string? ResolveParentKey(JsonElement fields)
    {
        if (fields.TryGetProperty("parent", out var parent) &&
            parent.ValueKind != JsonValueKind.Null &&
            parent.TryGetProperty("key", out var pk))
            return pk.GetString();

        if (fields.TryGetProperty("customfield_10014", out var epicLink) &&
            epicLink.ValueKind != JsonValueKind.Null)
            return epicLink.GetString();

        return null;
    }

    private static JiraEpicDto MapEpic(string key, JsonElement fields, int done, int total)
    {
        var title  = fields.GetProperty("summary").GetString() ?? "";
        var status = MapStatus(fields.GetProperty("status").GetProperty("name").GetString() ?? "");

        var priority = fields.TryGetProperty("priority", out var pri) &&
                       pri.ValueKind != JsonValueKind.Null
            ? MapPriority(pri.GetProperty("name").GetString())
            : "Medium";

        var (assigneeName, assigneeInitials) = ResolveAssignee(fields);

        var labels = fields.TryGetProperty("labels", out var lbls)
            ? lbls.EnumerateArray().Select(l => l.GetString()!).ToList()
            : [];

        var functionalArea = labels.Count > 0 ? labels[0] : "General";
        var remainingLabels = labels.Count > 1 ? labels[1..] : labels;

        var description = fields.TryGetProperty("description", out var desc) &&
                          desc.ValueKind != JsonValueKind.Null
            ? ExtractText(desc)
            : "";

        var dueDate = fields.TryGetProperty("duedate", out var due) &&
                      due.ValueKind != JsonValueKind.Null
            ? due.GetString() ?? ""
            : "";

        return new JiraEpicDto(key, title, description, status, priority, functionalArea,
            new AssigneeDto(assigneeName, assigneeInitials),
            done, total, dueDate, remainingLabels);
    }

    private static (string Name, string Initials) ResolveAssignee(JsonElement fields)
    {
        if (!fields.TryGetProperty("assignee", out var a) || a.ValueKind == JsonValueKind.Null)
            return ("Unassigned", "?");

        var name = a.TryGetProperty("displayName", out var dn) ? dn.GetString() ?? "Unknown" : "Unknown";
        var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var initials = parts.Length >= 2
            ? $"{parts[0][0]}{parts[^1][0]}".ToUpper()
            : name.Length > 0 ? name[0].ToString().ToUpper() : "?";

        return (name, initials);
    }

    private static string MapStatus(string s) => s.ToLower() switch
    {
        "in progress" or "in review" or "in development" or "in testing" => "In Progress",
        "blocked"     or "impediment"                                     => "Blocked",
        "done"        or "closed"    or "resolved" or "released"          => "Done",
        _                                                                  => "To Do",
    };

    private static string MapPriority(string? p) => p?.ToLower() switch
    {
        "highest" or "critical" or "blocker" => "Highest",
        "high"    or "major"                 => "High",
        "medium"  or "normal"                => "Medium",
        _                                    => "Low",
    };

    private static string ExtractText(JsonElement node)
    {
        var sb = new StringBuilder();
        AppendText(node, sb);
        return sb.ToString().Trim();
    }

    private static void AppendText(JsonElement node, StringBuilder sb)
    {
        if (node.TryGetProperty("text", out var text))
            sb.Append(text.GetString());

        if (!node.TryGetProperty("content", out var content)) return;

        foreach (var child in content.EnumerateArray())
        {
            AppendText(child, sb);
            if (child.TryGetProperty("type", out var t) &&
                t.GetString() is "paragraph" or "heading" or "bulletList")
                sb.Append('\n');
        }
    }

    private static HttpClient BuildClient(JiraConfig config)
    {
        var client      = new HttpClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{config.Email}:{config.ApiToken}"));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", credentials);
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        return client;
    }
}
