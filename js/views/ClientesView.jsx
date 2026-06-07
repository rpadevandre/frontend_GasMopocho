function ClientesView() {
  const [clientes, , recargarClientes] = useFetch("/clientes");
  const [busqueda, setBusqueda]         = React.useState("");
  const [pagina, setPagina]             = React.useState(1);
  const [modal, setModal]               = React.useState(null);
  const [form, setForm]                 = React.useState({ nombre: "", direccion: "", correo: "", celular: "" });
  const [error, setError]               = React.useState("");

  const filtrados    = clientes.filter((c) =>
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
        <StatCard icon="users" accent="blue" label="Total Clientes"        value={clientes.length} />
        <StatCard icon="mail"  accent="blue" label="Clientes con correo"   value={clientes.filter((c) => c.correo).length} />
        <StatCard icon="phone" accent="red"  label="Clientes con celular"  value={clientes.filter((c) => c.celular).length} />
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
