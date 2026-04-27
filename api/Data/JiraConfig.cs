namespace api.Data;

public class JiraConfig
{
    public int      Id         { get; set; } = 1;
    public string   ServerUrl  { get; set; } = "";
    public string   Email      { get; set; } = "";
    public string   ApiToken   { get; set; } = "";
    public string   ProjectKey { get; set; } = "";
    public DateTime UpdatedAt  { get; set; }
}
