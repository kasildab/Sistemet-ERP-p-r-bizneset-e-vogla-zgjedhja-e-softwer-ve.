import { Button } from "./ui/button";
import { useState } from "react";
import {
  Plus,
  Search,
  ChevronRight,
  Building2,
  CheckCircle2,
  Clock3,
  Archive,
  Pencil,
  History,
} from "lucide-react";
import type { Supplier, Save, Status } from "./client";
import { events, statusNames, actions } from "./suppliers.mjs";
import { initials, Modal, date } from "./shared";
const clean = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
type Tab = Status | "all";
const filters: [Tab, string, typeof Building2][] = [
  ["all", "Gjithsej", Building2],
  ["approved", "Të miratuar", CheckCircle2],
  ["pending", "Në pritje", Clock3],
  ["inactive", "Joaktivë", Archive],
];
const buttons: Record<string, string> = {
  approve: "Mirato furnitorin",
  disable: "Çaktivizo",
  restore: "Rikthe për miratim",
};
function Badge({ status }: { status: Status }) {
  return <span className={"badge " + status}>{statusNames[status]}</span>;
}
export default function Suppliers({
  list,
  save,
  manager,
}: {
  list: Supplier[];
  save: Save;
  manager: boolean;
}) {
  const [filter, setFilter] = useState<Tab>("all"),
    [q, setQ] = useState("");
  const [panel, setPanel] = useState(""),
    [selected, setSelected] = useState<Supplier>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const rows = list.filter(
    (s) =>
      (filter === "all" || s.status === filter) &&
      clean([s.name, s.city, s.nipt, s.email, s.phone].join(" ")).includes(
        clean(q.trim()),
      ),
  );
  function open(name: string, s?: Supplier) {
    setError("");
    setSelected(s);
    setPanel(name);
  }
  async function commit(action: string, data?: object) {
    setBusy(true);
    setError("");
    try {
      await save("suppliers", {
        action,
        id: selected?.id,
        version: selected?.version,
        data,
      });
      open("");
      setQ("");
      setFilter("all");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section className="heading">
        <div>
          <h1>Furnitorët</h1>
          <p>Regjistri i furnitorëve dhe kushtet e pagesës</p>
        </div>
        <Button className="primary" onClick={() => open("form")}>
          <Plus />
          Furnitor i ri
        </Button>
      </section>
      <div className="stats">
        {filters.map(([value, label, Icon]) => (
          <button
            key={value}
            className={"stat " + value}
            aria-pressed={value === filter}
            onClick={() => setFilter(value)}
          >
            <span className="tile">
              <Icon />
            </span>
            <span>
              {label}
              <strong>
                {value === "all"
                  ? list.length
                  : list.filter((s) => s.status === value).length}
              </strong>
            </span>
          </button>
        ))}
      </div>
      <section className="card">
        <div className="tools">
          <h2>Lista e furnitorëve</h2>
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label="Kërko"
              placeholder="Kërko me emër, NIPT ose qytet"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <div className="grid labels">
          <span>Furnitori</span>
          <span>NIPT</span>
          <span>Qyteti</span>
          <span>Afati i pagesës</span>
          <span>Gjendja</span>
          <span />
        </div>
        {rows.map((s) => (
          <button
            className="grid item"
            key={s.id}
            onClick={() => open("detail", s)}
          >
            <span className="company">
              <i>{initials(s.name)}</i>
              <span>
                {s.name}
                <small>{s.email || s.phone || s.nipt}</small>
              </span>
            </span>
            <span>{s.nipt}</span>
            <span>{s.city}</span>
            <span>{s.days ? s.days + " ditë" : "Menjëherë"}</span>
            <Badge status={s.status} />
            <ChevronRight />
          </button>
        ))}
        {!rows.length && (
          <p className="empty">
            Nuk u gjet asnjë furnitor.{" "}
            {q || filter !== "all" ? (
              <button
                onClick={() => {
                  setQ("");
                  setFilter("all");
                }}
              >
                Pastro filtrat
              </button>
            ) : null}
          </p>
        )}
        <div className="count">
          {rows.length} nga {list.length} furnitorë
        </div>
      </section>
      {panel && (
        <Modal
          title={
            panel === "form"
              ? selected
                ? "Ndrysho furnitorin"
                : "Furnitor i ri"
              : selected!.name
          }
          close={() => !busy && open("")}
        >
          {panel === "form" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(e.currentTarget));
                commit(selected ? "edit" : "create", {
                  ...data,
                  days: Number(data.days),
                });
              }}
            >
              <div className="fields">
                {(
                  [
                    ["name", "Emri i furnitorit", 140],
                    ["nipt", "NIPT", 20],
                    ["city", "Qyteti", 80],
                    ["days", "Afati i pagesës në ditë", 3],
                    ["email", "Email", 180],
                    ["phone", "Telefoni", 28],
                  ] as const
                ).map(([name, title, len]) => {
                  const required = !["email", "phone"].includes(name);
                  return (
                    <label key={name}>
                      {title}
                      {required ? " *" : ""}
                      <input
                        name={name}
                        type={
                          name === "days"
                            ? "number"
                            : name === "email"
                              ? "email"
                              : "text"
                        }
                        min="0"
                        max="365"
                        maxLength={len}
                        defaultValue={
                          selected?.[name] ?? (name === "days" ? 30 : "")
                        }
                        required={required}
                      />
                    </label>
                  );
                })}
              </div>
              <p className="hint">
                Furnitori i ri kërkon miratim. Ndryshimi i emrit ose i NIPT-it
                kërkon miratim të ri.
              </p>
              <footer>
                <button type="button" onClick={() => open("")} disabled={busy}>
                  Anulo
                </button>
                <Button className="primary" disabled={busy}>
                  Ruaj furnitorin
                </Button>
              </footer>
            </form>
          ) : (
            selected && (
              <>
                <div className="info">
                  <Badge status={selected.status} />
                  <p>
                    {selected.nipt} · {selected.city}
                  </p>
                  <p>
                    {selected.email} {selected.phone}
                  </p>
                  <p>
                    Pagesa{" "}
                    {selected.days
                      ? "brenda " + selected.days + " ditëve"
                      : "e menjëhershme"}
                  </p>
                </div>
                <h3>
                  <History />
                  Historiku i furnitorit
                </h3>
                <div className="history">
                  {selected.history
                    .slice()
                    .reverse()
                    .map((h) => (
                      <details key={h.version}>
                        <summary>
                          {events[h.action]} · {date(h.updatedAt)} ·{" "}
                          {statusNames[h.status]}
                        </summary>
                        {h.name} · {h.nipt} · {h.city} · {h.days} ditë ·{" "}
                        {h.email} {h.phone}
                      </details>
                    ))}
                </div>
                {panel === "confirm" ? (
                  <div>
                    <p>
                      Furnitori do të mbetet në historik. Nuk mund të zgjidhet
                      për urdhra të rinj.
                    </p>
                    <footer>
                      <button
                        disabled={busy}
                        onClick={() => setPanel("detail")}
                      >
                        Anulo
                      </button>
                      <button
                        disabled={busy}
                        className="danger"
                        onClick={() => commit("disable")}
                      >
                        Konfirmo çaktivizimin
                      </button>
                    </footer>
                  </div>
                ) : (
                  <footer>
                    {actions[selected.status]
                      .filter((a) => manager || a === "edit")
                      .map((a) =>
                        a === "edit" ? (
                          <button
                            key={a}
                            disabled={busy}
                            onClick={() => open("form", selected)}
                          >
                            <Pencil />
                            Ndrysho
                          </button>
                        ) : (
                          <button
                            key={a}
                            disabled={busy}
                            className={a === "disable" ? "danger" : "primary"}
                            onClick={() =>
                              a === "disable" ? setPanel("confirm") : commit(a)
                            }
                          >
                            {buttons[a]}
                          </button>
                        ),
                      )}
                  </footer>
                )}
              </>
            )
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </>
  );
}
