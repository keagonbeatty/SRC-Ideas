using api.Admin;
using api.Admin.Dtos;
using api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/admin/functional-areas")]
[Authorize(Roles = "Admin")]
public class AdminFunctionalAreasController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetFunctionalAreas()
    {
        var fas = await db.FunctionalAreas
            .Include(f => f.Spaces)
            .OrderBy(f => f.Name)
            .ToListAsync();

        return Ok(fas.Select(AdminMappers.ToFaDto));
    }

    [HttpPost]
    public async Task<IActionResult> CreateFunctionalArea(CreateFaRequest req)
    {
        var fa = new FunctionalArea { Id = Guid.NewGuid().ToString(), Name = req.Name };
        db.FunctionalAreas.Add(fa);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetFunctionalAreas), AdminMappers.ToFaDto(fa));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateFunctionalArea(string id, UpdateFaRequest req)
    {
        var fa = await db.FunctionalAreas.Include(f => f.Spaces).FirstOrDefaultAsync(f => f.Id == id);
        if (fa is null) return NotFound();
        fa.Name = req.Name;
        await db.SaveChangesAsync();
        return Ok(AdminMappers.ToFaDto(fa));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteFunctionalArea(string id)
    {
        var fa = await db.FunctionalAreas.FindAsync(id);
        if (fa is null) return NotFound();
        db.FunctionalAreas.Remove(fa);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
