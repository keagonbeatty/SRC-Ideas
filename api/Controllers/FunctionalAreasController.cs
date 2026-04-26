using api.Data;
using api.Spaces.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/functional-areas")]
public class FunctionalAreasController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var areas = await db.FunctionalAreas
            .OrderBy(f => f.Name)
            .Select(f => new FunctionalAreaDto(f.Id, f.Name))
            .ToListAsync();

        return Ok(areas);
    }
}
