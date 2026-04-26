using System.Security.Claims;
using api.Data;
using api.Ideas.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class IdeasController(AppDbContext db) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> CreateIdea(CreateIdeaRequest req)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var space = await db.Spaces.FindAsync(req.SpaceId);
        if (space is null)
            return BadRequest("Space not found.");

        var functionalArea = await db.FunctionalAreas.FindAsync(req.FunctionalAreaId);
        if (functionalArea is null)
            return BadRequest("Functional area not found.");

        var idea = new Idea
        {
            Title = req.Title,
            Summary = req.Summary,
            SpaceId = req.SpaceId,
            FunctionalAreaId = req.FunctionalAreaId,
            SubmittedById = userId,
            SubmittedAt = DateTime.UtcNow,
            Status = "Under Review"
        };

        db.Ideas.Add(idea);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { }, new IdeaDto(
            idea.Id,
            idea.Title,
            idea.Summary,
            idea.SpaceId,
            space.Name,
            idea.FunctionalAreaId,
            functionalArea.Name,
            idea.SubmittedById,
            idea.SubmittedBy!.FirstName + " " + idea.SubmittedBy.LastName,
            idea.SubmittedBy!.FirstName[0] + idea.SubmittedBy.LastName[0].ToString(),
            idea.SubmittedAt,
            idea.Status,
            0,    // upvotes
            0,    // downvotes
            null, // myVote
            []    // comments
        ));
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var ideas = await db.Ideas
            .Include(i => i.SubmittedBy)
            .Include(i => i.Space)
            .Include(i => i.FunctionalArea)
            .Include(i => i.Votes)
            .Include(i => i.Comments)
                .ThenInclude(c => c.User)
            .OrderByDescending(i => i.SubmittedAt)
            .Select(i => new IdeaDto(
                i.Id,
                i.Title,
                i.Summary,
                i.SpaceId,
                i.Space!.Name,
                i.FunctionalAreaId,
                i.FunctionalArea!.Name,
                i.SubmittedById,
                i.SubmittedBy!.FirstName + " " + i.SubmittedBy.LastName,
                i.SubmittedBy!.FirstName[0] + i.SubmittedBy.LastName[0].ToString(),
                i.SubmittedAt,
                i.Status,
                i.Votes.Count(v => v.IsUpvote),
                i.Votes.Count(v => !v.IsUpvote),
                i.Votes.Where(v => v.UserId == userId).Select(v => (bool?)v.IsUpvote).FirstOrDefault(),
                i.Comments.OrderBy(c => c.CreatedAt).Select(c => new CommentDto(
                    c.Id,
                    c.UserId,
                    c.User!.FirstName + " " + c.User.LastName,
                    c.User!.FirstName[0] + c.User.LastName[0].ToString(),
                    c.Content,
                    c.CreatedAt
                ))
            ))
            .ToListAsync();

        return Ok(ideas);
    }

}
