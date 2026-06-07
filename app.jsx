/* ============================================================
   Gas Mapocho — vistas, App root
   ============================================================ */

const API = "http://localhost:8080/api";

function apiFetch(path, options = {}, signal) {
  const token = localStorage.getItem("gm_token");
  return fetch(API + path, {
    signal,
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(options.headers || {}),
    },
  }).then((r) => {
    if (!r.ok) return r.json().then((e) => Promise.reject(e.detail || "Error"));
    if (r.status === 204) return null;
    return r.json();
  });
}

/* ---------- Hook para fetch con cleanup automático ---------- */
function useFetch(path, deps = []) {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const reload = React.useCallback(() => {
    const ctrl = new AbortController();
    setLoading(true);
    apiFetch(path, {}, ctrl.signal)
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { if (e?.name !== "AbortError") { setData([]); setLoading(false); } });
    return () => ctrl.abort();
  }, [path]);

  React.useEffect(() => {
    const cleanup = reload();
    return cleanup;
  }, deps);

  return [data ?? [], loading, reload];
}

/* ---------- Shared bits ---------- */
function SearchBar({ placeholder, value, onChange }) {
  return (
    <div className="toolbar">
      <div className="searchbox">
        <Icon name="search" size={18} />
        <input placeholder={placeholder} value={value} onChange={onChange} />
      </div>
    </div>
  );
}

function RowActions({ onView, onEdit, onDelete }) {
  return (
    <div className="rowactions">
      {onView && <button className="act act--view" title="Ver" onClick={onView}><Icon name="eye" size={16} /></button>}
      <button className="act act--edit" title="Editar" onClick={onEdit}><Icon name="pencil" size={16} /></button>
      <button className="act act--del" title="Eliminar" onClick={onDelete}><Icon name="trash" size={16} /></button>
    </div>
  );
}

function Pagination({ label, page, totalPages, onPrev, onNext }) {
  return (
    <div className="pagination">
      <span className="pagination__label">{label}</span>
      <div className="pager">
        <button className="pager__btn" onClick={onPrev} disabled={page <= 1}>Anterior</button>
        <button className="pager__num pager__num--active">{page}</button>
        <button className="pager__btn" onClick={onNext} disabled={page >= totalPages}>Siguiente</button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className="stat">
      <div className={"stat__icon stat__icon--" + accent}><Icon name={icon} size={22} /></div>
      <div className="stat__body">
        <span className="stat__label">{label}</span>
        <span className="stat__value">{value}</span>
      </div>
    </div>
  );
}

function PageHead({ title, subtitle, actions }) {
  return (
    <div className="pagehead">
      <div>
        <h1 className="pagehead__title">{title}</h1>
        <p className="pagehead__sub">{subtitle}</p>
      </div>
      <div className="pagehead__actions">{actions}</div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,left:0,background:"rgba(0,0,0,.4)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center"}}
      onClick={onClose}>
      <div className="card" style={{padding:28,minWidth:360,maxWidth:480,width:"100%"}} onClick={(e) => e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <strong style={{fontSize:18}}>{title}</strong>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"var(--muted)"}}>x</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ============================================================
   VENTAS
   ============================================================ */
const PER_PAGE = 5;

function VentasView() {
  const [ventas, , recargarVentas]       = useFetch("/ventas");
  const [clientes]                        = useFetch("/clientes");
  const [productos]                       = useFetch("/inventario");
  const [busqueda, setBusqueda]           = React.useState("");
  const [pagina, setPagina]               = React.useState(1);
  const [modalNueva, setModalNueva]       = React.useState(false);
  const [form, setForm]                   = React.useState({ cliente_id: "", producto_id: "", fecha: "", monto: "" });
  const [error, setError]                 = React.useState("");

  const filtradas = ventas.filter((v) =>
    (v.cliente || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (v.producto || "").toLowerCase().includes(busqueda.toLowerCase())
  );
  const totalPages  = Math.max(1, Math.ceil(filtradas.length / PER_PAGE));
  const paginaActual = filtradas.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const guardarVenta = (e) => {
    e.preventDefault();
    setError("");
    apiFetch("/ventas", {
      method: "POST",
      body: JSON.stringify({
        cliente_id: Number(form.cliente_id),
        producto_id: Number(form.producto_id),
        fecha: form.fecha,
        monto: Number(form.monto),
      }),
    })
      .then(() => {
        setModalNueva(false);
        setForm({ cliente_id: "", producto_id: "", fecha: "", monto: "" });
        recargarVentas();
      })
      .catch((err) => setError(String(err)));
  };

  return (
    <div className="view">
      <PageHead title="Ventas" subtitle="Administra la información de las ventas"
        actions={<button className="btn btn--red" onClick={() => setModalNueva(true)}><Icon name="plus" size={17} /> Nueva Venta</button>} />
      <div className="card">
        <SearchBar placeholder="Buscar venta" value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
        <table className="table">
          <thead><tr>
            <th>ID</th><th>Nombre del cliente</th><th>Código</th><th>Producto</th>
            <th>Fecha</th><th>Monto</th>
          </tr></thead>
          <tbody>
            {paginaActual.map((r) => (
              <tr key={r.id}>
                <td className="td-id">{r.id}</td>
                <td className="td-strong">{r.cliente}</td>
                <td>{r.codigo}</td>
                <td>{r.producto}</td>
                <td>{r.fecha}</td>
                <td className="td-money">${(Number(r.monto) || 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          label={`Mostrando ${paginaActual.length} de ${filtradas.length} ventas`}
          page={pagina} totalPages={totalPages}
          onPrev={() => setPagina((p) => Math.max(1, p - 1))}
          onNext={() => setPagina((p) => Math.min(totalPages, p + 1))}
        />
      </div>
      <div className="stats stats--2">
        <StatCard icon="cart" accent="blue" label="Total Ventas" value={ventas.length} />
        <StatCard icon="dollar" accent="red" label="Venta total del mes"
          value={"$" + ventas.reduce((s, v) => s + (Number(v.monto) || 0), 0).toFixed(2)} />
      </div>

      {modalNueva && (
        <Modal title="Nueva Venta" onClose={() => setModalNueva(false)}>
          <form onSubmit={guardarVenta}>
            <label className="field">
              <span className="field__label">Cliente</span>
              <select className="field__input" required value={form.cliente_id}
                onChange={(e) => setForm({ ...form, cliente_id: e.target.value })}>
                <option value="">Seleccionar...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Producto</span>
              <select className="field__input" required value={form.producto_id}
                onChange={(e) => setForm({ ...form, producto_id: e.target.value })}>
                <option value="">Seleccionar...</option>
                {productos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Fecha</span>
              <input className="field__input" type="date" required value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
            </label>
            <label className="field">
              <span className="field__label">Monto ($)</span>
              <input className="field__input" type="number" step="0.01" min="0" required value={form.monto}
                onChange={(e) => setForm({ ...form, monto: e.target.value })} />
            </label>
            {error && <p style={{color:"var(--red)",fontSize:13,margin:"0 0 10px"}}>{error}</p>}
            <button className="btn btn--red btn--block" type="submit">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   CLIENTES
   ============================================================ */
function ClientesView() {
  const [clientes, , recargarClientes]  = useFetch("/clientes");
  const [busqueda, setBusqueda]          = React.useState("");
  const [pagina, setPagina]              = React.useState(1);
  const [modal, setModal]                = React.useState(null);
  const [form, setForm]                  = React.useState({ nombre: "", direccion: "", correo: "", celular: "" });
  const [error, setError]                = React.useState("");

  const filtrados   = clientes.filter((c) =>
    (c.nombre || "").toLowerCase().includes(busqueda.toLowerCase())
  );
  const totalPages   = Math.max(1, Math.ceil(filtrados.length / PER_PAGE));
  const paginaActual = filtrados.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const abrirNuevo = () => {
    setForm({ nombre: "", direccion: "", correo: "", celular: "" });
    setError("");
    setModal({ modo: "nuevo" });
  };

  const abrirEditar = (c) => {
    setForm({ nombre: c.nombre, direccion: c.direccion, correo: c.correo || "", celular: c.celular || "" });
    setError("");
    setModal({ modo: "editar", id: c.id });
  };

  const eliminar = (id) => {
    if (!window.confirm("¿Eliminar este cliente?")) return;
    apiFetch("/clientes/" + id, { method: "DELETE" })
      .then(recargarClientes)
      .catch(console.error);
  };

  const guardar = (e) => {
    e.preventDefault();
    setError("");
    const esEditar = modal.modo === "editar";
    apiFetch(esEditar ? "/clientes/" + modal.id : "/clientes", {
      method: esEditar ? "PUT" : "POST",
      body: JSON.stringify(form),
    })
      .then(() => { setModal(null); recargarClientes(); })
      .catch((err) => setError(String(err)));
  };

  return (
    <div className="view">
      <PageHead title="Clientes" subtitle="Administra la información de los clientes"
        actions={<button className="btn btn--red" onClick={abrirNuevo}><Icon name="plus" size={17} /> Nuevo cliente</button>} />
      <div className="card">
        <SearchBar placeholder="Buscar cliente..." value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
        <table className="table">
          <thead><tr>
            <th>ID</th><th>Nombre y apellido</th><th>Dirección</th>
            <th>Correo</th><th>Número de celular</th><th className="ta-c">Acción</th>
          </tr></thead>
          <tbody>
            {paginaActual.map((r) => (
              <tr key={r.id}>
                <td className="td-id">{r.id}</td>
                <td className="td-strong">{r.nombre}</td>
                <td>{r.direccion}</td>
                <td><a className="td-link" href="#" onClick={(e) => e.preventDefault()}>{r.correo}</a></td>
                <td>{r.celular}</td>
                <td><RowActions
                  onEdit={() => abrirEditar(r)}
                  onDelete={() => eliminar(r.id)}
                /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          label={"Mostrando " + paginaActual.length + " de " + filtrados.length + " clientes"}
          page={pagina} totalPages={totalPages}
          onPrev={() => setPagina((p) => Math.max(1, p - 1))}
          onNext={() => setPagina((p) => Math.min(totalPages, p + 1))}
        />
      </div>
      <div className="stats stats--4">
        <StatCard icon="users" accent="blue" label="Total Clientes" value={clientes.length} />
        <StatCard icon="mail" accent="blue" label="Clientes con correo" value={clientes.filter((c) => c.correo).length} />
        <StatCard icon="phone" accent="red" label="Clientes con celular" value={clientes.filter((c) => c.celular).length} />
      </div>

      {modal && (
        <Modal title={modal.modo === "nuevo" ? "Nuevo Cliente" : "Editar Cliente"} onClose={() => setModal(null)}>
          <form onSubmit={guardar}>
            {["nombre", "direccion", "correo", "celular"].map((campo) => (
              <label className="field" key={campo}>
                <span className="field__label" style={{textTransform:"capitalize"}}>{campo}</span>
                <input className="field__input"
                  required={campo === "nombre" || campo === "direccion"}
                  value={form[campo]}
                  onChange={(e) => setForm({ ...form, [campo]: e.target.value })} />
              </label>
            ))}
            {error && <p style={{color:"var(--red)",fontSize:13,margin:"0 0 10px"}}>{error}</p>}
            <button className="btn btn--red btn--block" type="submit">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   INVENTARIO
   ============================================================ */
function InventarioView() {
  const [productos, , recargarProductos] = useFetch("/inventario");
  const [busqueda, setBusqueda]           = React.useState("");
  const [pagina, setPagina]               = React.useState(1);
  const [modalNuevo, setModalNuevo]       = React.useState(false);
  const [modalStock, setModalStock]       = React.useState(null);
  const [form, setForm]                   = React.useState({ nombre: "", codigo: "", stock: "" });
  const [nuevoStock, setNuevoStock]       = React.useState("");
  const [error, setError]                 = React.useState("");

  const filtrados   = productos.filter((p) =>
    (p.nombre || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.codigo || "").toLowerCase().includes(busqueda.toLowerCase())
  );
  const totalPages   = Math.max(1, Math.ceil(filtrados.length / PER_PAGE));
  const paginaActual = filtrados.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const guardarProducto = (e) => {
    e.preventDefault();
    setError("");
    apiFetch("/inventario", {
      method: "POST",
      body: JSON.stringify({ nombre: form.nombre, codigo: form.codigo, stock: Number(form.stock) }),
    })
      .then(() => {
        setModalNuevo(false);
        setForm({ nombre: "", codigo: "", stock: "" });
        recargarProductos();
      })
      .catch((err) => setError(String(err)));
  };

  const guardarStock = (e) => {
    e.preventDefault();
    apiFetch("/inventario/" + modalStock.id + "/stock", {
      method: "PATCH",
      body: JSON.stringify({ stock: Number(nuevoStock) }),
    })
      .then(() => { setModalStock(null); setNuevoStock(""); recargarProductos(); })
      .catch(console.error);
  };

  return (
    <div className="view">
      <PageHead title="Inventario" subtitle="Administra la información de los productos en inventario"
        actions={
          <button className="btn btn--red" onClick={() => { setError(""); setModalNuevo(true); }}>
            <Icon name="plus" size={17} /> Nuevo Producto
          </button>
        } />
      <div className="card">
        <SearchBar placeholder="Buscar producto" value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
        <table className="table">
          <thead><tr>
            <th>ID</th><th>Nombre del producto</th><th>Código</th>
            <th>Stock</th><th className="ta-c">Acción</th>
          </tr></thead>
          <tbody>
            {paginaActual.map((r) => (
              <tr key={r.id}>
                <td className="td-id">{r.id}</td>
                <td className="td-strong">{r.nombre}</td>
                <td>{r.codigo}</td>
                <td>
                  <span className={"stockpill" + (r.stock <= 10 ? " stockpill--low" : "")}>{r.stock}</span>
                </td>
                <td>
                  <div className="rowactions">
                    <button className="act act--edit" title="Actualizar stock"
                      onClick={() => { setModalStock({ id: r.id, nombre: r.nombre, stock: r.stock }); setNuevoStock(String(r.stock)); }}>
                      <Icon name="pencil" size={16} />
                    </button>
                    <button className="act act--del" title="Eliminar"
                      onClick={() => {
                        if (!window.confirm("¿Eliminar el producto \"" + r.nombre + "\"?")) return;
                        apiFetch("/inventario/" + r.id, { method: "DELETE" })
                          .then(recargarProductos)
                          .catch((err) => window.alert("Error: " + err));
                      }}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          label={"Mostrando " + paginaActual.length + " de " + filtrados.length + " productos"}
          page={pagina} totalPages={totalPages}
          onPrev={() => setPagina((p) => Math.max(1, p - 1))}
          onNext={() => setPagina((p) => Math.min(totalPages, p + 1))}
        />
      </div>
      <div className="stats stats--4">
        <StatCard icon="box" accent="blue" label="Total productos" value={productos.length} />
        <StatCard icon="stock" accent="red" label="Stock total" value={productos.reduce((s, p) => s + (Number(p.stock) || 0), 0)} />
        <StatCard icon="chart" accent="blue" label="Bajo stock (10 o menos)" value={productos.filter((p) => p.stock <= 10).length} />
        <StatCard icon="check" accent="red" label="Sin stock" value={productos.filter((p) => p.stock === 0).length} />
      </div>

      {modalNuevo && (
        <Modal title="Nuevo Producto" onClose={() => setModalNuevo(false)}>
          <form onSubmit={guardarProducto}>
            <label className="field">
              <span className="field__label">Nombre</span>
              <input className="field__input" required value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </label>
            <label className="field">
              <span className="field__label">Código</span>
              <input className="field__input" required value={form.codigo}
                onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
            </label>
            <label className="field">
              <span className="field__label">Stock inicial</span>
              <input className="field__input" type="number" min="0" required value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </label>
            {error && <p style={{color:"var(--red)",fontSize:13,margin:"0 0 10px"}}>{error}</p>}
            <button className="btn btn--red btn--block" type="submit">Guardar</button>
          </form>
        </Modal>
      )}

      {modalStock && (
        <Modal title={"Actualizar stock - " + modalStock.nombre} onClose={() => setModalStock(null)}>
          <form onSubmit={guardarStock}>
            <label className="field">
              <span className="field__label">Nuevo stock</span>
              <input className="field__input" type="number" min="0" required value={nuevoStock}
                onChange={(e) => setNuevoStock(e.target.value)} />
            </label>
            <button className="btn btn--blue btn--block" type="submit">Actualizar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const VIEWS = { clientes: ClientesView, inventario: InventarioView, ventas: VentasView };

/* ---------- App root ---------- */
function App() {
  // Siempre empieza en login — el token solo se usa para los headers de API
  const [logged, setLogged]     = React.useState(false);
  const [view, setView]         = React.useState("ventas");
  const [collapsed, setCollapsed] = React.useState(false);

  const handleLogin = (token) => {
    localStorage.setItem("gm_token", token);
    setLogged(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("gm_token");
    setLogged(false);
  };

  if (!logged) return React.createElement(Login, { onLogin: handleLogin });

  const ViewComp = VIEWS[view] || VentasView;

  return (
    <div className={"app" + (collapsed ? " app--collapsed" : "")}>
      <Sidebar view={view} setView={setView} onLogout={handleLogout} collapsed={collapsed} />
      <div className="app__main">
        <Topbar onToggle={() => setCollapsed((c) => !c)} onLogout={handleLogout} />
        <main className="content">
          <ViewComp />
        </main>
        <footer className="footer">©2024 Gas Mapocho. Todos los derechos reservados.</footer>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
