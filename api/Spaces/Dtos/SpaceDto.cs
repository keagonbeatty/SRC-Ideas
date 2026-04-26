namespace api.Spaces.Dtos;

public record FunctionalAreaDto(string Id, string Name);

public record SpaceDto(string Id, string Name, IEnumerable<FunctionalAreaDto> FunctionalAreas);
