namespace api.Data;

public class Champion
{
    public string DivisionId       { get; set; } = string.Empty;
    public string SpaceId          { get; set; } = string.Empty;
    public string FunctionalAreaId { get; set; } = string.Empty;
    public string UserId           { get; set; } = string.Empty;

    public Division?        Division       { get; set; }
    public Space?           Space          { get; set; }
    public FunctionalArea?  FunctionalArea { get; set; }
    public ApplicationUser? User           { get; set; }
}
