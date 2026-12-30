using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using BizFlow.Api;
using BizFlow.Api.Modules.Purchases;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

public sealed class ApiTests : IDisposable
{
    const string Path = "/api/purchases/suppliers";
    readonly SqliteConnection connection = new("Data Source=:memory:");
    readonly WebApplicationFactory<Program> app;
    readonly HttpClient client;
    readonly string password = Guid.NewGuid().ToString("N") + "!Ax7";
    static SupplierInput Data(string nipt = "DEMO12345") => new("Letra Test", nipt, "Tiranë", "a@example.invalid", "", 30);
    public ApiTests()
    {
        connection.Open();
        app = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseEnvironment("Development");
            b.UseSetting("Jwt:Key", Guid.NewGuid().ToString("N") + Guid.NewGuid().ToString("N"));
            b.ConfigureServices(s =>
            {
                s.RemoveAll<IDbContextOptionsConfiguration<BizDb>>();
                s.RemoveAll<DbContextOptions<BizDb>>();
                s.AddDbContext<BizDb>(o => o.UseSqlite(connection));
            });
        });
        client = app.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        using var scope = app.Services.CreateScope();
        scope.ServiceProvider.GetRequiredService<BizDb>().Database.EnsureCreated();
    }
    public void Dispose() { client.Dispose(); app.Dispose(); connection.Dispose(); }
    async Task Login(string role = Auth.Manager)
    {
        using var scope = app.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var user = new IdentityUser("prova");
        Assert.True((await roles.CreateAsync(new IdentityRole(role))).Succeeded);
        Assert.True((await users.CreateAsync(user, password)).Succeeded);
        Assert.True((await users.AddToRoleAsync(user, role)).Succeeded);
        var auth = await client.PostAsJsonAsync("/api/auth/login", new { username = "prova", password });
        auth.EnsureSuccessStatusCode();
        var jwt = (await auth.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt);
    }
    async Task<Supplier> Create()
    {
        var response = await client.PostAsJsonAsync(Path, Data());
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<Supplier>())!;
    }
    [Fact]
    public async Task AnonymousDenied()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync(Path)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PostAsJsonAsync(Path, Data())).StatusCode);
    }
    [Fact]
    public async Task InvalidCredentialsDenied()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PostAsJsonAsync("/api/auth/login", new { username = "none", password })).StatusCode);
    }
    [Fact]
    public async Task OpenApiAvailable()
    {
        var response = await client.GetAsync("/swagger/v1/swagger.json");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("/approve", await response.Content.ReadAsStringAsync());
    }
    [Fact]
    public async Task ClerkCannotApprove()
    {
        await Login(Auth.Clerk);
        var s = await Create();
        Assert.False(s.CanOrder());
        var r = await client.PostAsJsonAsync($"{Path}/{s.Id}/approve", new Revision(1));
        Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
    }
    [Fact]
    public async Task DuplicateNormalizedNipt()
    {
        await Login(); await Create();
        var r = await client.PostAsJsonAsync(Path, Data(" demo 12345 "));
        Assert.Equal(HttpStatusCode.Conflict, r.StatusCode);
        Assert.Single((await client.GetFromJsonAsync<Supplier[]>(Path))!);
    }
    [Fact]
    public async Task InvalidDays()
    {
        await Login();
        var r = await client.PostAsJsonAsync(Path, Data() with { Days = -1 });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
    }
    [Fact]
    public async Task HistoryAndApprovals()
    {
        await Login();
        var s = await Create();
        var url = $"{Path}/{s.Id}";
        Assert.Equal("pending", s.Status);
        async Task<Supplier> Change(string action, int version)
        {
            var r = await client.PostAsJsonAsync(url + "/" + action, new Revision(version));
            r.EnsureSuccessStatusCode();
            return (await r.Content.ReadFromJsonAsync<Supplier>())!;
        }
        Assert.True((await Change("approve", 1)).CanOrder());
        Assert.Equal(HttpStatusCode.Conflict, (await client.PutAsJsonAsync(url, new SupplierEdit(1, Data()))).StatusCode);
        Assert.False((await Change("disable", 2)).CanOrder());
        Assert.Equal(HttpStatusCode.Conflict, (await client.PostAsJsonAsync(url + "/approve", new Revision(3))).StatusCode);
        Assert.Equal("pending", (await Change("restore", 3)).Status);
        await Change("approve", 4);
        (await client.PutAsJsonAsync(url, new SupplierEdit(5, Data("DEMO88888")))).EnsureSuccessStatusCode();
        var saved = await client.GetFromJsonAsync<Supplier>(url);
        Assert.Equal("pending", saved!.Status);
        Assert.Equal(6, saved.History.Count);
        Assert.Equal("DEMO12345", saved.History.First().Nipt);
        Assert.All(saved.History, h => Assert.False(string.IsNullOrEmpty(h.ActorId)));
    }
}
