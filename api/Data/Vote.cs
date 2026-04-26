namespace api.Data;

public class Vote
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string IdeaId { get; set; } = string.Empty;
    public Idea? Idea { get; set; }
    public string UserId { get; set; } = string.Empty;
    public ApplicationUser? User { get; set; }
    public bool IsUpvote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
