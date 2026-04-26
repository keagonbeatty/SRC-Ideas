namespace api.Data;

public class Idea
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string SpaceId { get; set; } = string.Empty;
    public Space? Space { get; set; }
    public string FunctionalAreaId { get; set; } = string.Empty;
    public FunctionalArea? FunctionalArea { get; set; }
    public string SubmittedById { get; set; } = string.Empty;
    public ApplicationUser? SubmittedBy { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Under Review";
    public ICollection<Vote> Votes { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
}
