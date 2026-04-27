using System.ComponentModel.DataAnnotations;

namespace api.Jira.Dtos;

public record JiraEpicDto(
    string       Key,
    string       Title,
    string       Description,
    string       Status,
    string       Priority,
    string       FunctionalArea,
    AssigneeDto  Assignee,
    int          StoriesDone,
    int          StoriesTotal,
    string       DueDate,
    List<string> Labels
);

public record AssigneeDto(string Name, string Initials);

public record JiraConfigResponse(
    bool   IsConfigured,
    string ServerUrl,
    string Email,
    string ProjectKey
);

public record SaveJiraConfigRequest(
    [Required] string ServerUrl,
    [Required] string Email,
    [Required] string ApiToken,
    [Required] string ProjectKey
);

public record TestConnectionResponse(bool Success, string Message);
