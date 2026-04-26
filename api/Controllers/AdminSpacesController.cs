using api.Admin;
using api.Admin.Dtos;
using api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/admin/spaces")]
[Authorize(Roles = "Admin")]
public class AdminSpacesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSpaces()
    {
        var spaces = await db.Spaces
            .Include(s => s.FunctionalAreas).ThenInclude(f => f.Spaces)
            .OrderBy(s => s.Name)
            .ToListAsync();

        return Ok(spaces.Select(AdminMappers.ToSpaceDto));
    }

    [HttpPost]
    public async Task<IActionResult> CreateSpace(CreateSpaceRequest req)
    {
        var space = new Space { Id = Guid.NewGuid().ToString(), Name = req.Name };

        if (req.FunctionalAreaIds?.Any() == true)
        {
            var fas = await db.FunctionalAreas
                .Where(f => req.FunctionalAreaIds.Contains(f.Id))
                .ToListAsync();
            foreach (var fa in fas) space.FunctionalAreas.Add(fa);
        }

        db.Spaces.Add(space);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetSpaces), AdminMappers.ToSpaceDto(space));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSpace(string id, UpdateSpaceRequest req)
    {
        var space = await db.Spaces
            .Include(s => s.FunctionalAreas)
            .FirstOrDefaultAsync(s => s.Id == id);
        if (space is null) return NotFound();

        space.Name = req.Name;
        space.FunctionalAreas.Clear();

        if (req.FunctionalAreaIds?.Any() == true)
        {
            var fas = await db.FunctionalAreas
                .Where(f => req.FunctionalAreaIds.Contains(f.Id))
                .ToListAsync();
            foreach (var fa in fas) space.FunctionalAreas.Add(fa);
        }

        await db.SaveChangesAsync();
        return Ok(AdminMappers.ToSpaceDto(space));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSpace(string id)
    {
        var space = await db.Spaces.FindAsync(id);
        if (space is null) return NotFound();
        db.Spaces.Remove(space);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
