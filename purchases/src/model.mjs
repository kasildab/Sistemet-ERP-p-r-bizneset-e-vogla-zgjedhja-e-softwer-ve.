import { supplierChange, examples, requireThat } from "./suppliers.mjs";
export function seed() {
  return { suppliers: examples() };
}
export function apply(state, resource, command) {
  requireThat(
    command && typeof command === "object",
    "Mungojnë të dhënat.",
    400,
  );
  const now = new Date().toISOString();
  const uuid = () => crypto.randomUUID();
  if (resource === "suppliers") {
    const s = supplierChange(state.suppliers, command, uuid, now);
    return {
      ...state,
      suppliers: [s, ...state.suppliers.filter((row) => row.id !== s.id)],
    };
  }
  requireThat(false, "Nuk u gjet.", 404);
}
