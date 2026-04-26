using api.Admin.Dtos;
using api.Data;

namespace api.Admin;

internal static class AdminMappers
{
    internal static AdminFaDto ToFaDto(FunctionalArea f) => new(
        f.Id, f.Name, f.Spaces.OrderBy(s => s.Name).Select(s => s.Name).ToList()
    );

    internal static AdminSpaceDto ToSpaceDto(Space space) => new(
        space.Id, space.Name,
        space.FunctionalAreas.OrderBy(f => f.Name).Select(ToFaDto).ToList()
    );

    internal static AdminUserDto ToUserDto(ApplicationUser user, string role, int championCount = 0) => new(
        user.Id, user.FirstName, user.LastName, user.Email!, role,
        user.DivisionId, user.Division?.Name, user.Position, user.Voter, user.Weight, championCount
    );

    internal static PrioritizationSessionDto ToSessionDto(PrioritizationSession s) => new(
        s.Id, s.Title, s.VotesPerUser, s.StartedAt, s.EndedAt,
        s.StartedBy is not null ? $"{s.StartedBy.FirstName} {s.StartedBy.LastName}" : "Unknown",
        s.IsActive
    );
}
