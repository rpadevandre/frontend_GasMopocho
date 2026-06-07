function Login({ onLogin }) {
  const [email,    setEmail]    = React.useState("");
  const [pass,     setPass]     = React.useState("");
  const [error,    setError]    = React.useState("");
  const [cargando, setCargando] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    fetch("http://localhost:8080/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass }),
    })
      .then((r) => {
        if (!r.ok) return r.json().then((d) => Promise.reject(d.detail || "Error"));
        return r.json();
      })
      .then((data) => { onLogin(data.token); })
      .catch((msg) => setError(msg || "No se pudo conectar al servidor"))
      .finally(() => setCargando(false));
  };

  return (
    <div className="login">
      <svg className="wave wave--top" viewBox="0 0 1440 160" preserveAspectRatio="none">
        <path d="M0,0 L1440,0 L1440,96 C1140,150 980,70 720,92 C470,113 250,52 0,118 Z" />
      </svg>
      <svg className="wave wave--bottom" viewBox="0 0 1440 160" preserveAspectRatio="none">
        <path d="M0,160 L1440,160 L1440,40 C1180,98 950,30 700,70 C470,107 240,48 0,86 Z" />
      </svg>

      <div className="login__inner">
        <div className="login__left">
          <div className="login__logo">
            <img className="login__logo-img" src="assets/logo-gasmapocho.png" alt="Gas Mapocho" />
          </div>
          <img className="login__product" src="assets/balon-gas.png" alt="Balón de gas Gas Mapocho" />
        </div>

        <div className="login__right">
          <h1 className="login__title">PORTAL ADMINISTRATIVO</h1>
          <p className="login__eyebrow">INICIAR SESIÓN</p>
          <form className="card login__card" onSubmit={submit}>
            <label className="field">
              <span className="field__label">Email</span>
              <input className="field__input" type="email" placeholder="correo@gasmapocho.cl"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Contraseña</span>
              <input className="field__input" type="password" placeholder="••••••••"
                value={pass} onChange={(e) => setPass(e.target.value)} />
            </label>
            {error && <p style={{color:"#E2151F",fontSize:13,margin:"0 0 10px"}}>{error}</p>}
            <button className="btn btn--red btn--block" type="submit" disabled={cargando}>
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>
            <a className="login__forgot" href="#" onClick={(e) => e.preventDefault()}>
              ¿Olvidaste tu contraseña?
            </a>
          </form>
        </div>
      </div>
    </div>
  );
}
