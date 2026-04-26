namespace api.Data;

public class FunctionalArea
{
    public required string    Id   { get; set; }
    public required string Name { get; set; }

    public ICollection<Space>                 Spaces    { get; set; } = [];
}
