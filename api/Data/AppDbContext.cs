using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<RefreshToken>         RefreshTokens         => Set<RefreshToken>();
    public DbSet<Division>             Divisions             => Set<Division>();
    public DbSet<Space>                Spaces                => Set<Space>();
    public DbSet<FunctionalArea>       FunctionalAreas       => Set<FunctionalArea>();
    public DbSet<Champion>             Champions             => Set<Champion>();
    public DbSet<Idea>                 Ideas                 => Set<Idea>();
    public DbSet<Vote>                 Votes                 => Set<Vote>();
    public DbSet<Comment>              Comments              => Set<Comment>();
    public DbSet<PrioritizationSession> PrioritizationSessions => Set<PrioritizationSession>();
    public DbSet<JiraConfig>            JiraConfigs            => Set<JiraConfig>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Champion>(e =>
        {
            e.HasKey(c => new { c.DivisionId, c.SpaceId, c.FunctionalAreaId });
            e.HasOne(c => c.Division).WithMany().HasForeignKey(c => c.DivisionId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.Space).WithMany().HasForeignKey(c => c.SpaceId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.FunctionalArea).WithMany().HasForeignKey(c => c.FunctionalAreaId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.User).WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Division>(e =>
        {
            e.HasKey(d => d.Id);
            e.Property(d => d.Id).ValueGeneratedNever();
        });

        builder.Entity<ApplicationUser>(e =>
        {
            e.HasOne(u => u.Division)
             .WithMany()
             .HasForeignKey(u => u.DivisionId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<RefreshToken>(e =>
        {
            e.HasKey(t => t.Id);
            e.HasIndex(t => t.Token).IsUnique();
            e.HasOne(t => t.User)
             .WithMany(u => u.RefreshTokens)
             .HasForeignKey(t => t.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Space>(e =>
        {
            e.HasKey(s => s.Id);
            e.Property(s => s.Id).ValueGeneratedNever();
            e.HasMany(s => s.FunctionalAreas)
             .WithMany(f => f.Spaces)
             .UsingEntity("SpaceFunctionalArea");
        });

        builder.Entity<FunctionalArea>(e =>
        {
            e.HasKey(f => f.Id);
            e.Property(f => f.Id).ValueGeneratedNever();
        });

        builder.Entity<Idea>(e =>
        {
            e.HasKey(i => i.Id);
            e.Property(i => i.Id).ValueGeneratedNever();
            e.HasOne(i => i.Space).WithMany().HasForeignKey(i => i.SpaceId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(i => i.FunctionalArea).WithMany().HasForeignKey(i => i.FunctionalAreaId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(i => i.SubmittedBy).WithMany().HasForeignKey(i => i.SubmittedById).OnDelete(DeleteBehavior.Restrict);
            e.HasMany(i => i.Votes).WithOne(v => v.Idea).HasForeignKey(v => v.IdeaId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(i => i.Comments).WithOne(c => c.Idea).HasForeignKey(c => c.IdeaId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Vote>(e =>
        {
            e.HasKey(v => v.Id);
            e.Property(v => v.Id).ValueGeneratedNever();
            e.HasOne(v => v.User).WithMany().HasForeignKey(v => v.UserId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(v => new { v.IdeaId, v.UserId }).IsUnique();
        });

        builder.Entity<Comment>(e =>
        {
            e.HasKey(c => c.Id);
            e.Property(c => c.Id).ValueGeneratedNever();
            e.HasOne(c => c.User).WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<PrioritizationSession>(e =>
        {
            e.HasKey(p => p.Id);
            e.Property(p => p.Id).ValueGeneratedNever();
            e.HasOne(p => p.StartedBy).WithMany().HasForeignKey(p => p.StartedById).OnDelete(DeleteBehavior.Restrict);
            e.Ignore(p => p.IsActive);
        });
    }
}
