using Microsoft.AspNetCore.Identity;

namespace api.Data;

public class ApplicationUser : IdentityUser
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? DivisionId { get; set; }
    public Division? Division { get; set; }
    public string? Position { get; set; }
    public bool Voter { get; set; } = false;
    public int Weight { get; set; } = 1;

    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}
