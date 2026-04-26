namespace api.Auth.Dtos;

public record AuthResponse(
    string                AccessToken,
    string                RefreshToken,
    int                   ExpiresIn,    // seconds
    string                UserId,
    string                Email,
    string                FirstName,
    string                LastName,
    IReadOnlyList<string> Roles
);
