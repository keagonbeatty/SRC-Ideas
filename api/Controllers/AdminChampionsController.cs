using api.Admin.Dtos;
using api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/admin/champions")]
[Authorize(Roles = "Admin")]
public class AdminChampionsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetChampions([FromQuery] string divisionId, [FromQuery] string spaceId)
    {
        var fas = await db.FunctionalAreas
            .Where(f => f.Spaces.Any(s => s.Id == spaceId))
            .OrderBy(f => f.Name)
            .ToListAsync();

        var champions = await db.Champions
            .Include(c => c.User)
            .Where(c => c.DivisionId == divisionId && c.SpaceId == spaceId)
            .ToListAsync();

        var result = fas.Select(f =>
        {
            var champ = champions.FirstOrDefault(c => c.FunctionalAreaId == f.Id);
            return new FaChampionDto(
                f.Id,
                f.Name,
                champ?.User is not null
                    ? new ChampionUserDto(
                        champ.UserId,
                        $"{champ.User.FirstName} {champ.User.LastName}",
                        $"{champ.User.FirstName[0]}{champ.User.LastName[0]}".ToUpper())
                    : null
            );
        }).ToList();

        return Ok(result);
    }

    [HttpPut]
    public async Task<IActionResult> SetChampion(SetChampionRequest req)
    {
        var existing = await db.Champions.FindAsync(req.DivisionId, req.SpaceId, req.FunctionalAreaId);

        if (req.UserId is null)
        {
            if (existing is not null) db.Champions.Remove(existing);
        }
        else
        {
            var user = await db.Users.FirstOrDefaultAsync(u => u.Id == req.UserId && u.DivisionId == req.DivisionId);
            if (user is null) return BadRequest(new { message = "User does not belong to the specified division." });

            if (existing is not null)
                existing.UserId = req.UserId;
            else
                db.Champions.Add(new Champion
                {
                    DivisionId       = req.DivisionId,
                    SpaceId          = req.SpaceId,
                    FunctionalAreaId = req.FunctionalAreaId,
                    UserId           = req.UserId,
                });
        }

        await db.SaveChangesAsync();
        return Ok();
    }
}
