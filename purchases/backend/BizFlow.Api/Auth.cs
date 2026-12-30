using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace BizFlow.Api;

public record Credentials(string Username, string Password);

public static class Auth
{
    public const string Issuer = "BizFlow", Audience = "BizFlow.Web";
    public const string Manager = "Purchases.Manager", Clerk = "Purchases.Clerk";
    public static SymmetricSecurityKey Key(IConfiguration config)
    {
        var secret = config["Jwt:Key"];
        if (string.IsNullOrWhiteSpace(secret) || Encoding.UTF8.GetByteCount(secret) < 32)
            throw new InvalidOperationException("Vendos Jwt:Key me të paktën 32 bajte në user-secrets.");
        return new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
    }
    public static async Task<IResult> Login(Credentials input, UserManager<IdentityUser> users,
        SignInManager<IdentityUser> signIn, IConfiguration config)
    {
        if (string.IsNullOrWhiteSpace(input.Username) || string.IsNullOrEmpty(input.Password))
            return Results.Unauthorized();
        var user = await users.FindByNameAsync(input.Username);
        if (user is null || !(await signIn.CheckPasswordSignInAsync(user, input.Password, true)).Succeeded)
            return Results.Unauthorized();
        var roles = await users.GetRolesAsync(user);
        var claims = new List<Claim> { new(ClaimTypes.NameIdentifier, user.Id), new(ClaimTypes.Name, user.UserName!) };
        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));
        var token = new JwtSecurityToken(Issuer, Audience, claims, expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: new SigningCredentials(Key(config), SecurityAlgorithms.HmacSha256));
        return Results.Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token), roles });
    }
    // Explicit one-time creation in development. No shared default login.
    public static async Task CreateLocalUser(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        foreach (var role in new[] { Clerk, Manager })
            if (!await roles.RoleExistsAsync(role)) Verify(await roles.CreateAsync(new IdentityRole(role)));
        var name = app.Configuration["Local:Username"] ?? throw new InvalidOperationException("Mungon Local:Username.");
        var password = app.Configuration["Local:Password"] ?? throw new InvalidOperationException("Mungon Local:Password.");
        var user = new IdentityUser(name);
        Verify(await users.CreateAsync(user, password));
        Verify(await users.AddToRoleAsync(user, Manager));
        static void Verify(IdentityResult result)
        {
            if (!result.Succeeded) throw new InvalidOperationException(string.Join(", ", result.Errors.Select(e => e.Code)));
        }
    }
}
