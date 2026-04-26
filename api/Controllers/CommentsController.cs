using System.Security.Claims;
using api.Data;
using api.Ideas.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace api.Controllers;

[ApiController]
[Authorize]
[Route("api/ideas")]
public class CommentsController(AppDbContext db) : ControllerBase
{
    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(string id, CreateCommentRequest req)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var idea = await db.Ideas.FindAsync(id);
        if (idea is null)
            return NotFound();

        var comment = new Comment
        {
            IdeaId    = id,
            UserId    = userId,
            Content   = req.Content,
            CreatedAt = DateTime.UtcNow,
        };

        db.Comments.Add(comment);
        await db.SaveChangesAsync();

        var user = await db.Users.FindAsync(userId);
        return CreatedAtAction("GetAll", "Ideas", new { }, new CommentDto(
            comment.Id,
            userId,
            user!.FirstName + " " + user.LastName,
            user.FirstName[0] + user.LastName[0].ToString(),
            comment.Content,
            comment.CreatedAt
        ));
    }
}
