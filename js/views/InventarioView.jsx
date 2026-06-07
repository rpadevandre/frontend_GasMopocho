function InventarioView() {
  const [productos, , recargarProductos] = useFetch("/inventario");
  const [busqueda, setBusqueda]           = React.useState("");
  const [pagina, setPagina]               = React.useState(1);
  const [modalNuevo, setModalNuevo]       = React.useState(false);
  const [modalStock, setModalStock]       = React.useState(null);
  const [form, setForm]                   = React.useState({ nombre: "", codigo: "", stock: "" });
  const [nuevoStock, setNuevoStock]       = React.useState("");
  const [error, setError]                 = React.useState("");

  const filtrados    = productos.filter((p) =>
    (p.nombre || "").toLowerCase().includes(busqueda.toLowerCase()) ||
    (p.codigo  || "").toLowerCase().includes(busqueda.toLowerCase())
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
        <StatCard icon="box"   accent="blue" label="Total productos"       value={productos.length} />
        <StatCard icon="stock" accent="red"  label="Stock total"           value={productos.reduce((s, p) => s + (Number(p.stock) || 0), 0)} />
        <StatCard icon="chart" accent="blue" label="Bajo stock (10 o menos)" value={productos.filter((p) => p.stock <= 10).length} />
        <StatCard icon="check" accent="red"  label="Sin stock"             value={productos.filter((p) => p.stock === 0).length} />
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
