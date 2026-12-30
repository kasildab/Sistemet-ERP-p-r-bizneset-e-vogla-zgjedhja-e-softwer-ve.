import { apply, seed } from "./model.mjs";
export type Status = "approved" | "pending" | "inactive";
export type Details = {
  name: string;
  nipt: string;
  city: string;
  email: string;
  phone: string;
  days: number;
};
export type Supplier = Details & {
  id: string;
  status: Status;
  version: number;
  updatedAt: string;
  history: (Omit<Supplier, "history"> & {
    action: "create" | "approve" | "edit" | "disable" | "restore";
  })[];
};
export type State = { suppliers: Supplier[]; mode: string };
export type Save = (resource: string, cmd: object) => Promise<void>;
const key = "bizflow.demo.blerje.v2";
export async function access(resource?: string, cmd?: Command): Promise<State> {
  if (location.protocol === "file:") {
    const raw = localStorage.getItem(key);
    let state = raw ? JSON.parse(raw) : seed();
    if (resource) {
      state = apply(state, resource, cmd);
      localStorage.setItem(key, JSON.stringify(state));
    }
    return { ...state, mode: "Provë lokale" };
  }
  const path = "/api/purchases/suppliers";
  if (resource && cmd) {
    if (resource !== "suppliers") throw new Error("Modul i panjohur.");
    const { action, id, version, data } = cmd;
    const suffix =
      action === "create"
        ? ""
        : action === "edit"
          ? "/" + id
          : "/" + id + "/" + action;
    await request(
      path + suffix,
      action === "edit" ? "PUT" : "POST",
      action === "create" ? data : { version, data },
    );
  }
  return { suppliers: await request(path), mode: "SQL Server" };
}
type Command = {
  action?: string;
  id?: string;
  version?: number;
  data?: object;
};
let jwt = "";
export function logout() {
  jwt = "";
}
export const offline = location.protocol === "file:";
export async function login(username: string, password: string) {
  const result = await request("/api/auth/login", "POST", {
    username,
    password,
  });
  jwt = result.token;
  return result.roles.includes("Purchases.Manager") as boolean;
}
async function request(path: string, method = "GET", body?: object) {
  const res = await fetch(path, {
    method,
    headers: {
      ...(jwt ? { Authorization: "Bearer " + jwt } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    if (jwt) {
      logout();
      window.dispatchEvent(new Event("expired"));
    }
    throw new Error("Identifikimi dështoi ose sesioni skadoi.");
  }
  const value = await res.json().catch(() => null);
  if (!res.ok)
    throw new Error(
      value?.error ??
        (res.status === 403
          ? "Ky veprim kërkon autorizim."
          : "Kontrollo të dhënat dhe lidhjen me serverin."),
    );
  return value;
}
