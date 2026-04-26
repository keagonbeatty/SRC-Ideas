using System.ComponentModel.DataAnnotations;

namespace api.Admin.Dtos;

public record AdminDivisionDto(string Id, string Name, int UserCount);

public record CreateDivisionRequest([Required] string Name);

public record UpdateDivisionRequest([Required] string Name);

public record AdminFaDto(string Id, string Name, IReadOnlyList<string> SpaceNames);

public record AdminSpaceDto(string Id, string Name, IReadOnlyList<AdminFaDto> FunctionalAreas);

public record CreateSpaceRequest([Required] string Name, IEnumerable<string>? FunctionalAreaIds = null);

public record UpdateSpaceRequest([Required] string Name, IEnumerable<string>? FunctionalAreaIds = null);

public record CreateFaRequest([Required] string Name);

public record UpdateFaRequest([Required] string Name);

public record AdminUserDto(
    string Id,
    string FirstName,
    string LastName,
    string Email,
    string Role,
    string? DivisionId,
    string? DivisionName,
    string? Position,
    bool Voter,
    int Weight,
    int ChampionCount
);

public record UpdateUserRequest(
    [Required] string Role,
    string? DivisionId,
    string? Position,
    bool Voter,
    int Weight
);

// ── Champions ────────────────────────────────────────────────────────────────

public record ChampionUserDto(string UserId, string FullName, string Initials);

public record FaChampionDto(string FaId, string FaName, ChampionUserDto? Champion);

public record SetChampionRequest(
    [Required] string DivisionId,
    [Required] string SpaceId,
    [Required] string FunctionalAreaId,
    string? UserId
);

// ── Prioritization ───────────────────────────────────────────────────────────

public record PrioritizationSessionDto(
    string Id,
    string Title,
    int VotesPerUser,
    DateTime StartedAt,
    DateTime? EndedAt,
    string StartedByName,
    bool IsActive
);

public record PrioritizationStatusDto(
    PrioritizationSessionDto? Active,
    IReadOnlyList<PrioritizationSessionDto> History
);

public record StartPrioritizationRequest(
    [Required] string Title,
    [Required, Range(1, 100)] int VotesPerUser
);
