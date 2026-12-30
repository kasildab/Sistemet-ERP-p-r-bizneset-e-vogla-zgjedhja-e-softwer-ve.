import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Building2,
  Database,
  RefreshCw,
  BookOpen,
  Check,
} from "lucide-react";
import { Button } from "./ui/button";
import { login, logout, offline, access, type State } from "./client";
import Suppliers from "./SupplierScreen";
import { Modal } from "./shared";
import "./style.css";
function App() {
  const [state, setState] = useState<State>(),
    [failure, setFailure] = useState(""),
    [help, setHelp] = useState(false),
    [notice, setNotice] = useState(0);
  const [logged, setLogged] = useState(offline),
    [manager, setManager] = useState(offline);
  function exit() {
    logout();
    setLogged(false);
    setState(undefined);
    setHelp(false);
    setFailure("");
  }
  const [page, setPage] = useState("suppliers");
  function refresh() {
    access()
      .then((s) => {
        setState(s);
        setFailure("");
      })
      .catch((e) => setFailure(e.message));
  }
  useEffect(() => {
    if (logged) refresh();
  }, [logged]);
  useEffect(() => {
    window.addEventListener("expired", exit);
    return () => window.removeEventListener("expired", exit);
  }, []);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(0), 2400);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  async function save(resource: string, cmd: object) {
    const next = await access(resource, cmd);
    setState(next);
    setNotice(Date.now());
  }
  if (!logged)
    return (
      <form
        className="login card"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = new FormData(e.currentTarget);
          try {
            setManager(
              await login(String(body.get("user")), String(body.get("pass"))),
            );
            setFailure("");
            setLogged(true);
          } catch (err) {
            setFailure((err as Error).message);
          }
        }}
      >
        <div className="logo">
          <Layers /> BizFlow ERP
        </div>
        <h1>Hyr në sistem</h1>
        <p className="mb-5">Blerjet dhe furnitorët</p>
        <label>
          Përdoruesi
          <input autoComplete="username" name="user" required />
        </label>
        <label>
          Fjalëkalimi
          <input
            autoComplete="current-password"
            name="pass"
            type="password"
            required
          />
        </label>
        <Button className="primary w-full">Hyr</Button>
        {failure && <p role="alert">{failure}</p>}
      </form>
    );
  return (
    <div className="shell">
      <aside>
        <div className="logo">
          <Layers /> BizFlow <b>ERP</b>
        </div>
        <nav>
          <small>CIKLI I SHPENZIMEVE</small>
          <button
            aria-pressed={page === "suppliers"}
            onClick={() => setPage("suppliers")}
          >
            <Building2 />
            Furnitorët
          </button>
        </nav>
        <button className="help" onClick={() => setHelp(true)}>
          <BookOpen />
          Udhëzuesi
        </button>
      </aside>
      <main>
        <div className="bar">
          <span>
            BizFlow ERP　 /　 <b>Blerjet</b>
          </span>
          <span>
            <Database />
            {state?.mode ?? "Po lidhet…"}
            <button
              className="icon"
              title="Rifresko"
              aria-label="Rifresko"
              onClick={refresh}
            >
              <RefreshCw />
            </button>
            {!offline && <button onClick={exit}>Dil</button>}
          </span>
        </div>
        <div className="content">
          {failure && <p role="alert">{failure}</p>}
          {state && page === "suppliers" && (
            <Suppliers list={state.suppliers} manager={manager} save={save} />
          )}
        </div>
      </main>
      {notice > 0 && (
        <div className="toast" role="status">
          <Check />
          Ndryshimet u ruajtën.
        </div>
      )}
      {help && (
        <Modal title="Si përdoret moduli" close={() => setHelp(false)}>
          <h3>Regjistrimi dhe miratimi</h3>
          <p>
            Shto furnitorin, plotëso të dhënat dhe ruaji. Hape nga lista për të
            verifikuar identitetin dhe për ta miratuar.
          </p>
          <h3>Kontrolli i brendshëm</h3>
          <p>
            Vetëm furnitorët e miratuar mund të marrin urdhra të rinj. Kur
            çaktivizon një furnitor, historiku i tij ruhet. Rikthimi kërkon
            miratim të ri.
          </p>
          <p className="hint">
            {state?.mode === "Provë lokale"
              ? "Skedari përdor ruajtjen lokale të shfletuesit. Përdor vetëm të dhëna të sajuara."
              : state?.mode === "SQL Server"
                ? "Lidhja me bazën e të dhënave është aktive."
                : "Të dhënat e provës humbasin me ndalimin e serverit."}
          </p>
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
