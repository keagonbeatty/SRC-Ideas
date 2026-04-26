using api.Auth;
using api.Auth.Dtos;
using api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(
    UserManager<ApplicationUser> userManager,
    AppDbContext db,
    ITokenService tokenService,
    IConfiguration config) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        if (await userManager.FindByEmailAsync(request.Email) is not null)
            return Conflict(new { message = "Email is already registered." });

        var user = new ApplicationUser
        {
            FirstName = request.FirstName,
            LastName  = request.LastName,
            Email     = request.Email,
            UserName  = request.Email,
        };

        var result = await userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
            return BadRequest(result.Errors.Select(e => e.Description));

        return Ok(await IssueTokensAsync(user));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);

        if (user is null || !await userManager.CheckPasswordAsync(user, request.Password))
            return Unauthorized(new { message = "Invalid email or password." });

        return Ok(await IssueTokensAsync(user));
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(RefreshRequest request)
    {
        var stored = await db.RefreshTokens
            .Include(t => t.User)
            .SingleOrDefaultAsync(t => t.Token == request.RefreshToken);

        if (stored is null || !stored.IsActive)
            return Unauthorized(new { message = "Invalid or expired refresh token." });

        // Rotate: revoke the old token before issuing a new pair
        stored.RevokedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return Ok(await IssueTokensAsync(stored.User));
    }

    [HttpPost("revoke")]
    public async Task<IActionResult> Revoke(RefreshRequest request)
    {
        var stored = await db.RefreshTokens
            .SingleOrDefaultAsync(t => t.Token == request.RefreshToken);

        if (stored is null || !stored.IsActive)
            return BadRequest(new { message = "Token not found or already revoked." });

        stored.RevokedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return NoContent();
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    private async Task<AuthResponse> IssueTokensAsync(ApplicationUser user)
    {
        var roles        = await userManager.GetRolesAsync(user);
        var accessToken  = tokenService.GenerateAccessToken(user, roles);
        var refreshValue = tokenService.GenerateRefreshToken();

        var expiryDays    = config.GetValue<int>("Jwt:RefreshTokenExpirationDays");
        var expiryMinutes = config.GetValue<int>("Jwt:AccessTokenExpirationMinutes");

        db.RefreshTokens.Add(new RefreshToken
        {
            Token     = refreshValue,
            UserId    = user.Id,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(expiryDays),
        });

        await db.SaveChangesAsync();

        return new AuthResponse(
            AccessToken:  accessToken,
            RefreshToken: refreshValue,
            ExpiresIn:    expiryMinutes * 60,
            UserId:       user.Id,
            Email:        user.Email!,
            FirstName:    user.FirstName,
            LastName:     user.LastName,
            Roles:        roles.ToList()
        );
    }
}
