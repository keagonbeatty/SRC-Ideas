namespace api.Data;

public class Space
{
    public required string    Id   { get; set; }
    public required string Name { get; set; }

    public ICollection<FunctionalArea> FunctionalAreas { get; set; } = [];
}
