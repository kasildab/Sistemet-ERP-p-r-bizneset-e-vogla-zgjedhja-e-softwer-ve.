using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;

namespace BizFlow.Api.Modules.Purchases;

public static class SupplierEndpoints
{
    public static void MapSuppliers(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/purchases/suppliers").WithTags("Furnitorët")
            .RequireAuthorization(p => p.RequireAuthenticatedUser().RequireRole(Auth.Clerk, Auth.Manager));
        group.MapGet("/", async (BizDb db) =>
            await db.Suppliers.AsNoTracking().Include(s => s.History.OrderBy(h => h.Version))
                .OrderByDescending(s => s.UpdatedAt).ToListAsync()).WithName("ListSuppliers");
        group.MapGet("/{id:guid}", async (Guid id, BizDb db) =>
            await db.Suppliers.AsNoTracking().Include(s => s.History.OrderBy(h => h.Version))
                .SingleOrDefaultAsync(s => s.Id == id) is Supplier s ? Results.Ok(s) : Results.NotFound());
        group.MapPost("/", (SupplierInput data, BizDb db, ClaimsPrincipal actor) =>
            Change(db, actor, null, "create", 0, data)).WithName("CreateSupplier");
        group.MapPut("/{id:guid}", (Guid id, SupplierEdit edit, BizDb db, ClaimsPrincipal actor) =>
            Change(db, actor, id, "edit", edit.Version, edit.Data)).WithName("EditSupplier");
        foreach (var transition in new[] { "approve", "disable", "restore" })
        {
            group.MapPost("/{id:guid}/" + transition, (Guid id, Revision rev, BizDb db, ClaimsPrincipal actor) =>
                Change(db, actor, id, transition, rev.Version, null))
                .RequireAuthorization(p => p.RequireRole(Auth.Manager)).WithName(transition + "Supplier");
        }
    }
    static IResult Invalid(string error) => Results.UnprocessableEntity(new { error });
    static IResult Conflict(string error) => Results.Conflict(new { error });
    static async Task<IResult> Change(BizDb db, ClaimsPrincipal actor, Guid? id, string action, int version, SupplierInput? input)
    {
        var userId = actor.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Results.Forbid();
        var s = id == null ? new Supplier() : await db.Suppliers.Include(x => x.History.OrderBy(h => h.Version))
            .SingleOrDefaultAsync(x => x.Id == id);
        if (s == null) return Results.NotFound(new { error = "Furnitori nuk u gjet." });
        if (s.Version != version) return Conflict("Të dhënat ndryshuan. Rifresko faqen.");
        switch (action)
        {
            case "create":
            case "edit" when s.Status != "inactive":
                if (input == null) return Invalid("Mungojnë të dhënat.");
                var name = input.Name?.Trim() ?? "";
                var city = input.City?.Trim() ?? "";
                var nipt = Regex.Replace(input.Nipt ?? "", @"\s+", "").ToUpperInvariant();
                var email = input.Email?.Trim() ?? "";
                var phone = input.Phone?.Trim() ?? "";
                if (name.Length is < 1 or > 140 || city.Length is < 1 or > 80 ||
                  !Regex.IsMatch(nipt, "^[A-Z0-9]{5,20}$") || input.Days is < 0 or > 365)
                    return Invalid("Kontrollo emrin, NIPT-in, qytetin dhe afatin e pagesës.");
                if (email.Length > 180 || email.Length > 0 && !Regex.IsMatch(email, @"^[^\s@]+@[^\s@]+\.[^\s@]+$") ||
                   phone.Length > 0 && !Regex.IsMatch(phone, @"^[+\d][\d ()-]{4,27}$"))
                    return Invalid("Kontrollo adresën e emailit dhe telefonin.");
                if (await db.Suppliers.AnyAsync(x => x.Id != s.Id && x.Nipt == nipt))
                    return Conflict("Ekziston një furnitor me këtë NIPT.");
                if (s.Name != name || s.Nipt != nipt) s.Status = "pending";
                s.Name = name; s.Nipt = nipt; s.City = city; s.Email = email; s.Phone = phone; s.Days = input.Days;
                break;
            case "approve" when s.Status == "pending": s.Status = "approved"; break;
            case "disable" when s.Status != "inactive": s.Status = "inactive"; break;
            case "restore" when s.Status == "inactive": s.Status = "pending"; break;
            default: return Conflict("Ky veprim nuk lejohet në këtë gjendje.");
        }
        s.Version++;
        s.UpdatedAt = DateTime.UtcNow;
        s.History.Add(new SupplierEvent
        {
            SupplierId = s.Id,
            Version = s.Version,
            ActorId = userId,
            Action = action,
            Status = s.Status,
            Name = s.Name,
            Nipt = s.Nipt,
            City = s.City,
            Email = s.Email,
            Phone = s.Phone,
            Days = s.Days,
            UpdatedAt = s.UpdatedAt
        });
        if (id == null) db.Suppliers.Add(s);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException) { return Conflict("Version i vjetruar. Rifresko faqen."); }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
        { return Conflict("NIPT ose version i përsëritur. Rifresko faqen."); }
        return id == null ? Results.Created($"/api/purchases/suppliers/{s.Id}", s) : Results.Ok(s);
    }
}
