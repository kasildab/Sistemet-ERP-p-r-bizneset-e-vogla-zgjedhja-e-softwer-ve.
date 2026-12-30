// @vitest-environment jsdom
import { it, expect, beforeAll, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Suppliers from "../src/SupplierScreen";
import { examples, eligible, supplierChange } from "../src/suppliers.mjs";
import type { Supplier } from "../src/client";
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
function setup(manager = true) {
  const save = vi.fn(async () => {});
  render(
    <Suppliers list={examples() as Supplier[]} save={save} manager={manager} />,
  );
  return save;
}
it("filtron dhe kërkon pa shenja diakritike", async () => {
  setup();
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /^Në pritje/ }));
  expect(screen.queryByText("Letra Studio")).toBeNull();
  await user.type(screen.getByRole("searchbox"), "shkoder");
  expect(screen.getByText("Fletorja")).toBeTruthy();
  expect(screen.getByText("1 nga 8 furnitorë")).toBeTruthy();
});
it("punonjësi nuk ka buton miratimi", async () => {
  setup(false);
  await userEvent.click(screen.getByText("Fletorja"));
  expect(screen.queryByText("Mirato furnitorin")).toBeNull();
});
it("përgjegjësi dërgon versionin me miratimin", async () => {
  const save = setup();
  await userEvent.click(screen.getByText("Fletorja"));
  await userEvent.click(screen.getByText("Mirato furnitorin"));
  expect(save).toHaveBeenCalledWith(
    "suppliers",
    expect.objectContaining({ action: "approve", version: 1 }),
  );
});
it("shton furnitor me afat numerik", async () => {
  const save = setup();
  await userEvent.click(screen.getByText("Furnitor i ri"));
  for (const [name, value] of Object.entries({
    name: "Alba",
    nipt: "TEST123",
    city: "Vlorë",
    days: "10",
  }))
    fireEvent.change(document.querySelector('[name="' + name + '"]')!, {
      target: { value },
    });
  await userEvent.click(screen.getByText("Ruaj furnitorin"));
  expect(save).toHaveBeenCalledWith(
    "suppliers",
    expect.objectContaining({
      action: "create",
      data: expect.objectContaining({ days: 10 }),
    }),
  );
});
it("NIPT unik dhe miratim i ri kur ndryshon identiteti", () => {
  const rows = examples(),
    s = rows[0];
  const change = (nipt: string) =>
    supplierChange(
      rows,
      { action: "edit", data: { ...s, nipt }, version: s.version, id: s.id },
      crypto.randomUUID,
      new Date().toISOString(),
    );
  expect(() => change("demo 00002")).toThrow(/NIPT/);
  const edited = change("PROVA99");
  expect(eligible(edited)).toBe(false);
  expect(edited.history[0].nipt).toBe(s.nipt);
});
it("një furnitor i çaktivizuar nuk mund të miratohet drejtpërdrejt", () => {
  const rows = examples(),
    s = rows.find((r) => r.status === "inactive");
  expect(eligible(s)).toBe(false);
  expect(() =>
    supplierChange(
      rows,
      { action: "approve", id: s.id, version: s.version },
      crypto.randomUUID,
      new Date().toISOString(),
    ),
  ).toThrow();
});

import { login, logout, access } from "../src/client";
afterEach(() => {
  logout();
  vi.unstubAllGlobals();
});
it("klienti përdor JWT dhe versionin e furnitorit në REST", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ roles: ["Purchases.Manager"], token: "test-only" }),
    )
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json([]));
  vi.stubGlobal("fetch", fetchMock);
  expect(await login("prova", "fjalekalim-test")).toBe(true);
  await access("suppliers", { action: "approve", id: "123", version: 4 });
  expect(fetchMock.mock.calls[1][0]).toBe(
    "/api/purchases/suppliers/123/approve",
  );
  expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe(
    "Bearer test-only",
  );
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ version: 4 });
  expect(localStorage.length).toBe(0);
});
it("skadimi i sesionit fshin tokenin nga memoria", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ roles: ["Purchases.Clerk"], token: "test-only" }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json([]));
  vi.stubGlobal("fetch", fetchMock);
  expect(await login("prova", "fjalekalim-test")).toBe(false);
  await expect(access()).rejects.toThrow(/skadoi/);
  await access();
  expect(fetchMock.mock.calls[2][1].headers.Authorization).toBeUndefined();
});
