using System.ComponentModel.DataAnnotations;

namespace api.Ideas.Dtos;

public record CreateIdeaRequest(
    [Required] string Title,
    [Required] string Summary,
    [Required] string SpaceId,
    [Required] string FunctionalAreaId
);

public record IdeaDto(
    string Id,
    string Title,
    string Summary,
    string SpaceId,
    string SpaceName,
    string FunctionalAreaId,
    string FunctionalAreaName,
    string SubmittedById,
    string SubmittedByName,
    string SubmittedByInitials,
    DateTime SubmittedAt,
    string Status,
    int Upvotes,
    int Downvotes,
    bool? MyVote,
    IEnumerable<CommentDto> Comments
);

public record CommentDto(
    string Id,
    string UserId,
    string UserName,
    string UserInitials,
    string Content,
    DateTime CreatedAt
);

public record CreateCommentRequest(
    [Required] string Content
);

public record VoteRequest(
    [Required] bool IsUpvote
);
