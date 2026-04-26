using System.Security.Claims;
using api.Data;
using api.Ideas.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Authorize]
[Route("api/ideas")]
public class VotesController(AppDbContext db) : ControllerBase
{
    [HttpPost("{id}/vote")]
    public async Task<IActionResult> Vote(string id, VoteRequest req)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var idea = await db.Ideas.FindAsync(id);
        if (idea is null)
            return NotFound();

        var existingVote = await db.Votes.FirstOrDefaultAsync(v => v.IdeaId == id && v.UserId == userId);

        if (existingVote is not null)
        {
            if (existingVote.IsUpvote == req.IsUpvote)
                db.Votes.Remove(existingVote);
            else
                existingVote.IsUpvote = req.IsUpvote;
        }
        else
        {
            db.Votes.Add(new Vote
            {
                IdeaId   = id,
                UserId   = userId,
                IsUpvote = req.IsUpvote,
            });
        }

        await db.SaveChangesAsync();
        return Ok();
    }
}
