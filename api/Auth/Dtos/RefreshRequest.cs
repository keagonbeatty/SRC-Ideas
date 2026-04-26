using System.ComponentModel.DataAnnotations;

namespace api.Auth.Dtos;

public record RefreshRequest(
    [Required] string RefreshToken
);
