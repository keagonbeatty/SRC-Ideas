using System.ComponentModel.DataAnnotations;

namespace api.Auth.Dtos;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required]               string Password
);
