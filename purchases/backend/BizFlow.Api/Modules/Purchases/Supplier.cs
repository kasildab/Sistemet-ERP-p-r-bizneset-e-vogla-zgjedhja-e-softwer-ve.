using System.ComponentModel.DataAnnotations;

namespace BizFlow.Api.Modules.Purchases;

public record SupplierInput(string Name, string Nipt, string City, string? Email, string? Phone, int Days);
public record SupplierEdit(int Version, SupplierInput Data);
public record Revision(int Version);
public class Supplier
{
    public Guid Id { get; set; } = Guid.NewGuid();
    [MaxLength(140)] public string Name { get; set; } = "";
    [MaxLength(20)] public string Nipt { get; set; } = "";
    [MaxLength(80)] public string City { get; set; } = "";
    [MaxLength(180)] public string Email { get; set; } = "";
    [MaxLength(28)] public string Phone { get; set; } = "";
    public int Days { get; set; }
    [MaxLength(10)] public string Status { get; set; } = "pending";
    public int Version { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<SupplierEvent> History { get; set; } = [];
    public bool CanOrder() => Status == "approved";
}
public class SupplierEvent
{
    public Guid SupplierId { get; set; }
    public int Version { get; set; }
    [MaxLength(450)] public string ActorId { get; set; } = "";
    [MaxLength(12)] public string Action { get; set; } = "";
    [MaxLength(10)] public string Status { get; set; } = "";
    [MaxLength(140)] public string Name { get; set; } = "";
    [MaxLength(20)] public string Nipt { get; set; } = "";
    [MaxLength(80)] public string City { get; set; } = "";
    [MaxLength(180)] public string Email { get; set; } = "";
    [MaxLength(28)] public string Phone { get; set; } = "";
    public int Days { get; set; }
    public DateTime UpdatedAt { get; set; }
}
