using System.ComponentModel.DataAnnotations;

namespace api.Auth.Dtos;

public record RegisterRequest(
    [Required, MinLength(2)] string FirstName,
    [Required, MinLength(2)] string LastName,
    [Required, EmailAddress]  string Email,
    [Required, MinLength(8)]  string Password
);
