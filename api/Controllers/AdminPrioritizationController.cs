using System.Security.Claims;
using api.Admin;
using api.Admin.Dtos;
using api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/admin/prioritization")]
[Authorize(Roles = "Admin")]
public class AdminPrioritizationController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPrioritizationStatus()
    {
        var sessions = await db.PrioritizationSessions
            .Include(p => p.StartedBy)
            .OrderByDescending(p => p.StartedAt)
            .ToListAsync();

        var active  = sessions.FirstOrDefault(p => p.EndedAt == null);
        var history = sessions.Where(p => p.EndedAt != null).ToList();

        return Ok(new PrioritizationStatusDto(
            active  is not null ? AdminMappers.ToSessionDto(active)  : null,
            history.Select(AdminMappers.ToSessionDto).ToList()
        ));
    }

    [HttpPost("start")]
    public async Task<IActionResult> StartPrioritization(StartPrioritizationRequest req)
    {
        var alreadyActive = await db.PrioritizationSessions.AnyAsync(p => p.EndedAt == null);
        if (alreadyActive)
            return Conflict(new { message = "A prioritization session is already active." });

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        var session = new PrioritizationSession
        {
            Id           = Guid.NewGuid().ToString(),
            Title        = req.Title,
            VotesPerUser = req.VotesPerUser,
            StartedAt    = DateTime.UtcNow,
            StartedById  = userId,
        };

        db.PrioritizationSessions.Add(session);
        await db.SaveChangesAsync();
        await db.Entry(session).Reference(p => p.StartedBy).LoadAsync();
        return Ok(AdminMappers.ToSessionDto(session));
    }

    [HttpPost("end")]
    public async Task<IActionResult> EndPrioritization()
    {
        var session = await db.PrioritizationSessions
            .Include(p => p.StartedBy)
            .FirstOrDefaultAsync(p => p.EndedAt == null);

        if (session is null)
            return NotFound(new { message = "No active prioritization session." });

        session.EndedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(AdminMappers.ToSessionDto(session));
    }
}
