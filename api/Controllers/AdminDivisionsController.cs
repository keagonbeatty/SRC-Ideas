using api.Admin.Dtos;
using api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/admin/divisions")]
[Authorize(Roles = "Admin")]
public class AdminDivisionsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetDivisions()
    {
        var divisions = await db.Divisions.OrderBy(d => d.Name).ToListAsync();

        var userCounts = await db.Users
            .Where(u => u.DivisionId != null)
            .GroupBy(u => u.DivisionId)
            .Select(g => new { DivisionId = g.Key, Count = g.Count() })
            .ToListAsync();

        return Ok(divisions.Select(d => new AdminDivisionDto(
            d.Id,
            d.Name,
            userCounts.FirstOrDefault(c => c.DivisionId == d.Id)?.Count ?? 0
        )));
    }

    [HttpPost]
    public async Task<IActionResult> CreateDivision(CreateDivisionRequest req)
    {
        var division = new Division { Id = Guid.NewGuid().ToString(), Name = req.Name };
        db.Divisions.Add(division);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetDivisions), new AdminDivisionDto(division.Id, division.Name, 0));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateDivision(string id, UpdateDivisionRequest req)
    {
        var division = await db.Divisions.FindAsync(id);
        if (division is null) return NotFound();
        division.Name = req.Name;
        await db.SaveChangesAsync();
        return Ok(new AdminDivisionDto(division.Id, division.Name, 0));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteDivision(string id)
    {
        var division = await db.Divisions.FindAsync(id);
        if (division is null) return NotFound();
        db.Divisions.Remove(division);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
