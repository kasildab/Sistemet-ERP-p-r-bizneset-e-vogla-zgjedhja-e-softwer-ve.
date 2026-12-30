using BizFlow.Api;
using BizFlow.Api.Modules.Purchases;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);
var services = builder.Services;
services.AddDbContext<BizDb>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("BizFlow")));
services.AddIdentityCore<IdentityUser>(options =>
{
    options.Password.RequiredLength = 12;
    options.Lockout.MaxFailedAccessAttempts = 5;
}).AddRoles<IdentityRole>().AddEntityFrameworkStores<BizDb>().AddSignInManager();
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
    .Configure<IConfiguration>((options, config) =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = Auth.Key(config),
            ValidateIssuer = true,
            ValidIssuer = Auth.Issuer,
            ValidateAudience = true,
            ValidAudience = Auth.Audience,
            ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(10)
        };
    });
services.AddAuthorization();
services.AddEndpointsApiExplorer();
services.AddSwaggerGen(o =>
{
    o.SwaggerDoc("v1", new OpenApiInfo { Title = "BizFlow • Blerjet", Version = "v1" });
    o.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });
    o.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        [new OpenApiSecurityScheme
        {
            Reference = new OpenApiReference
            { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
        }] = Array.Empty<string>()
    });
});
var app = builder.Build();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    if (args.Contains("--create-local-user"))
    {
        await Auth.CreateLocalUser(app);
        return;
    }
}
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapPost("/api/auth/login", Auth.Login).AllowAnonymous().WithTags("Identity");
app.MapSuppliers();
var dist = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "../../dist"));
if (Directory.Exists(dist))
    app.MapGet("/", () => Results.File(Path.Combine(dist, "index.html"), "text/html")).ExcludeFromDescription();
app.Run();
public partial class Program { }
