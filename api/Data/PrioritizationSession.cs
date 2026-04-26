namespace api.Data;

public class PrioritizationSession
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int VotesPerUser { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public string StartedById { get; set; } = string.Empty;
    public ApplicationUser? StartedBy { get; set; }

    public bool IsActive => EndedAt is null;
}
