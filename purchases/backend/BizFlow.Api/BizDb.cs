using BizFlow.Api.Modules.Purchases;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BizFlow.Api;

public class BizDb(DbContextOptions<BizDb> options) : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Supplier> Suppliers => Set<Supplier>();
    public DbSet<SupplierEvent> Events => Set<SupplierEvent>();
    protected override void OnModelCreating(ModelBuilder model)
    {
        base.OnModelCreating(model);
        model.Entity<Supplier>(s =>
        {
            s.ToTable("Suppliers", "purchases", t => t.HasCheckConstraint("CK_Supplier_Days", "[Days] BETWEEN 0 AND 365"));
            s.HasIndex(x => x.Nipt).IsUnique();
            s.Property(x => x.Version).IsConcurrencyToken();
            s.HasMany(x => x.History).WithOne().HasForeignKey(x => x.SupplierId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<SupplierEvent>(e =>
        {
            e.ToTable("SupplierHistory", "purchases");
            e.HasKey(x => new { x.SupplierId, x.Version });
        });
    }
}
