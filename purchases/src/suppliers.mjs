export class Problem extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}
export function requireThat(ok, message, status = 422) {
  if (!ok) throw new Problem(message, status);
}
export function field(value, max, required = false) {
  const s = typeof value === "string" ? value.trim() : "";
  requireThat(
    (!required || s.length > 0) && s.length <= max,
    "Kontrollo fushat e detyrueshme dhe gjatësinë e tyre.",
  );
  return s;
}
export const statusNames = {
  pending: "Në pritje",
  approved: "Miratuar",
  inactive: "Joaktiv",
};
export const events = {
  create: "U regjistrua",
  edit: "U përditësua",
  approve: "U miratua",
  disable: "U çaktivizua",
  restore: "U rikthye për miratim",
};
export const actions = {
  pending: ["edit", "approve", "disable"],
  approved: ["edit", "disable"],
  inactive: ["restore"],
};
export const eligible = (s) => s?.status === "approved";
function details(body) {
  const name = field(body.name, 140, true);
  const nipt = field(body.nipt, 30, true).replace(/\s+/g, "").toUpperCase();
  const city = field(body.city, 80, true);
  const email = field(body.email, 180);
  const phone = field(body.phone, 28);
  const days = body.days;
  requireThat(
    /^[A-Z0-9]{5,20}$/.test(nipt),
    "NIPT duhet të ketë 5–20 shkronja ose shifra.",
  );
  requireThat(
    !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    "Adresa e emailit nuk është e vlefshme.",
  );
  requireThat(
    !phone || /^[+\d][\d ()-]{4,27}$/.test(phone),
    "Numri i telefonit nuk është i vlefshëm.",
  );
  requireThat(
    Number.isInteger(days) && days >= 0 && days <= 365,
    "Afati i pagesës duhet të jetë nga 0 deri në 365 ditë.",
  );
  return { name, nipt, city, email, phone, days };
}
export function supplierChange(list, command, generateId, now) {
  const { action, id, data, version } = command;
  const prev = list.find((s) => s.id === id);
  const fresh = action === "create";
  if (!fresh) {
    requireThat(prev, "Furnitori nuk u gjet.", 404);
    requireThat(
      version === prev.version,
      "Të dhënat ndryshuan. Rifresko faqen dhe provo përsëri.",
      409,
    );
    requireThat(
      actions[prev.status].includes(action),
      "Ky veprim nuk lejohet në këtë gjendje.",
      409,
    );
  }
  let s;
  if (fresh || action === "edit") {
    const info = details(data ?? {});
    requireThat(
      !list.some((row) => row.nipt === info.nipt && row.id !== prev?.id),
      "Ekziston një furnitor me këtë NIPT.",
      409,
    );
    const changed = fresh || info.name !== prev.name || info.nipt !== prev.nipt;
    s = {
      ...info,
      id: fresh ? generateId() : prev.id,
      status: changed ? "pending" : prev.status,
    };
  } else {
    s = {
      ...prev,
      status: { approve: "approved", disable: "inactive", restore: "pending" }[
        action
      ],
    };
  }
  s.version = (prev?.version ?? 0) + 1;
  s.updatedAt = now;
  const { history, ...snapshot } = s;
  s.history = [...(prev?.history ?? []), { action, ...snapshot }];
  return s;
}
export function examples() {
  const rows = [];
  let seq = 0;
  const ts = () => new Date(Date.UTC(2026, 10, ++seq, 9)).toISOString();
  for (const [name, city, days, status] of [
    ["Letra Studio", "Tiranë", 30, "approved"],
    ["Alba Print", "Durrës", 15, "approved"],
    ["Fletorja", "Shkodër", 14, "pending"],
    ["Bojë & Letër", "Tiranë", 0, "approved"],
    ["Arti Grafik", "Korçë", 30, "pending"],
    ["Karton Plus", "Elbasan", 20, "inactive"],
    ["Libra Distribucion", "Vlorë", 45, "approved"],
    ["Pika Office", "Tiranë", 15, "approved"],
  ]) {
    const n = rows.length + 1;
    const id = "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
    const data = {
      name,
      city,
      days,
      nipt: "DEMO0000" + n,
      email: "zyra" + n + "@example.invalid",
    };
    const s = supplierChange(rows, { action: "create", data }, () => id, ts());
    rows.push(s);
    if (status !== "pending")
      rows[n - 1] = supplierChange(
        rows,
        {
          id,
          version: 1,
          action: status === "approved" ? "approve" : "disable",
        },
        () => id,
        ts(),
      );
  }
  return rows;
}
