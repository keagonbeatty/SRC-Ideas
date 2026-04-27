using api.Data;
using api.Jira;
using api.Jira.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace api.Controllers;

// ── Admin: connector config ───────────────────────────────────────────────────

[ApiController]
[Route("api/admin/connectors/jira")]
[Authorize(Roles = "Admin")]
public class AdminJiraConnectorController(AppDbContext db, JiraApiService jiraService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetConfig()
    {
        var config = await jiraService.GetConfigAsync();
        if (config is null)
            return Ok(new JiraConfigResponse(false, "", "", ""));

        return Ok(new JiraConfigResponse(true, config.ServerUrl, config.Email, config.ProjectKey));
    }

    [HttpPut]
    public async Task<IActionResult> SaveConfig(SaveJiraConfigRequest req)
    {
        var config = await jiraService.GetConfigAsync();

        if (config is null)
        {
            config = new JiraConfig { Id = 1 };
            db.JiraConfigs.Add(config);
        }

        config.ServerUrl  = req.ServerUrl.TrimEnd('/');
        config.Email      = req.Email.Trim();
        config.ApiToken   = req.ApiToken.Trim();
        config.ProjectKey = req.ProjectKey.Trim().ToUpper();
        config.UpdatedAt  = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(new JiraConfigResponse(true, config.ServerUrl, config.Email, config.ProjectKey));
    }

    [HttpDelete]
    public async Task<IActionResult> DeleteConfig()
    {
        var config = await jiraService.GetConfigAsync();
        if (config is not null)
        {
            db.JiraConfigs.Remove(config);
            await db.SaveChangesAsync();
        }
        return NoContent();
    }

    [HttpPost("test")]
    public async Task<IActionResult> TestConnection()
    {
        var result = await jiraService.TestAsync();
        return Ok(result);
    }
}

// ── User-facing: epics ────────────────────────────────────────────────────────

[ApiController]
[Route("api/jira")]
[Authorize]
public class JiraController(JiraApiService jiraService) : ControllerBase
{
    [HttpGet("epics")]
    public async Task<IActionResult> GetEpics()
    {
        var epics = await jiraService.GetEpicsAsync();
        return Ok(epics);
    }
}
