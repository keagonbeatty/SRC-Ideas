using api.Data;
using api.Spaces.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SpacesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var spaces = await db.Spaces
            .Include(s => s.FunctionalAreas)
            .OrderBy(s => s.Name)
            .Select(s => new SpaceDto(
                s.Id,
                s.Name,
                s.FunctionalAreas.OrderBy(f => f.Name).Select(f => new FunctionalAreaDto(f.Id, f.Name))
            ))
            .ToListAsync();

        return Ok(spaces);
    }
}
