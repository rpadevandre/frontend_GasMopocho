const PER_PAGE = 5;

function VentasView() {
  const [ventas, , recargarVentas]     = useFetch("/ventas");
  const [clientes]                      = useFetch("/clientes");
  const [productos]                     = useFetch("/inventario");
  const [busqueda, setBusqueda]         = React.useState("");
  const [pagina, setPagina]             = React.useState(1);
  const [modalNueva, setModalNueva]     = React.useState(false);
  const [form, setForm]                 = React.useState({ cliente_id: "", producto_id: "", fecha: "", monto: "" });
  const [error, setError]               = React.useState("");

  const filtradas    = ventas.filter((v) =>
    (v.cliente || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (v.producto || "").toLowerCase().includes(busqueda.toLowerCase())
  );
  const totalPages   = Math.max(1, Math.ceil(filtradas.length / PER_PAGE));
  const paginaActual = filtradas.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

  const guardarVenta = (e) => {
    e.preventDefault();
    setError("");
    apiFetch("/ventas", {
      method: "POST",
      body: JSON.stringify({
        cliente_id:  Number(form.cliente_id),
        producto_id: Number(form.producto_id),
        fecha:       form.fecha,
        monto:       Number(form.monto),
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
        <StatCard icon="cart"   accent="blue" label="Total Ventas" value={ventas.length} />
        <StatCard icon="dollar" accent="red"  label="Venta total del mes"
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
