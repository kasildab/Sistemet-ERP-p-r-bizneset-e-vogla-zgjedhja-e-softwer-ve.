using BizFlow.Api;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Xunit;

public sealed class MigrationTests
{
    [Fact]
    public void SqlServerModelMatchesMigrationAndProtectsNipt()
    {
        var options = new DbContextOptionsBuilder<BizDb>()
            .UseSqlServer("Server=localhost;Database=BizFlowSchemaCheck;Integrated Security=True")
            .Options;
        using var db = new BizDb(options);
        Assert.False(db.Database.HasPendingModelChanges());
        var sql = db.GetService<IMigrator>().GenerateScript(options: MigrationsSqlGenerationOptions.Idempotent);
        Assert.Contains("CREATE TABLE [purchases].[Suppliers]", sql);
        Assert.Contains("CREATE TABLE [purchases].[SupplierHistory]", sql);
        Assert.Contains("CREATE UNIQUE INDEX [IX_Suppliers_Nipt]", sql);
        Assert.Contains("CK_Supplier_Days", sql);
    }
}
