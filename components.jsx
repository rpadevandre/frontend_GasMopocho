/* ============================================================
   Gas Mapocho — primitives: icons, login, sidebar, topbar
   ============================================================ */
const { useState, useEffect, useRef } = React;

/* ---------- Icon set (lucide-style strokes) ---------- */
const ICON_PATHS = {
  menu: "M4 6h16 M4 12h16 M4 18h16",
  chevron: "m6 9 6 6 6-6",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  box: "m7.5 4.27 9 5.15 M3.29 7 12 12l8.71-5 M12 22V12 M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
  cart: "M8 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z M19 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z M2 2h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57L22 7H5.12",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
  search: "M21 21l-4.3-4.3 M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3Z",
  eye: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  pencil: "M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z",
  trash: "M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M10 11v6 M14 11v6",
  plus: "M12 5v14 M5 12h14",
  dollar: "M12 1v22 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  mail: "M22 7l-10 7L2 7 M2 5h20v14H2z",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.94.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.87.33 1.81.57 2.81.7A2 2 0 0 1 22 16.92Z",
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z",
  stock: "M21 8v13H3V8 M1 3h22v5H1z M10 12h4",
  chart: "M3 3v18h18 M18 17V9 M13 17V5 M8 17v-3",
  check: "M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4 12 14.01l-3-3",
  lock: "M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z M7 11V7a5 5 0 0 1 10 0v4",
};

function Icon({ name, size = 18, stroke = 2, className, style }) {
  return (
    <svg className={className} style={style} width={size} height={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {ICON_PATHS[name].split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : "M" + d} />
      ))}
    </svg>
  );
}

/* ---------- Brand wordmark (logo placeholder slot + wordmark) ---------- */
function Wordmark({ size = "md", id }) {
  const dims = size === "lg"
    ? { mark: 56, t1: 26, t2: 26 }
    : { mark: 34, t1: 16, t2: 16 };
  return (
    <div className="brand">
      <image-slot
        id={id}
        shape="circle"
        placeholder="LOGO"
        style={{ width: dims.mark + "px", height: dims.mark + "px", flex: "0 0 auto" }}
      ></image-slot>
      <div className="brand__text" style={{ lineHeight: 1 }}>
        <span className="brand__l1" style={{ fontSize: dims.t1 + "px" }}>GAS</span>
        <span className="brand__l2" style={{ fontSize: dims.t2 + "px" }}>MAPOCHO</span>
      </div>
    </div>
  );
}

/* ============================================================
   LOGIN
   ============================================================ */
function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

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

/* ============================================================
   SIDEBAR
   ============================================================ */
const NAV = [
  { key: "clientes", label: "Clientes", icon: "users" },
  { key: "inventario", label: "Inventario", icon: "box" },
  { key: "ventas", label: "Ventas", icon: "cart" },
];

function Sidebar({ view, setView, onLogout, collapsed }) {
  return (
    <aside className={"sidebar" + (collapsed ? " sidebar--collapsed" : "")}>
      <div className="sidebar__brand">
        <img className="sidebar__logo" src="assets/logo-gasmapocho.png" alt="Gas Mapocho" />
      </div>

      <div className="sidebar__section">PANEL ADMINISTRATIVO</div>

      <nav className="sidebar__nav">
        {NAV.map((n) => (
          <button key={n.key}
            className={"navitem" + (view === n.key ? " navitem--active" : "")}
            onClick={() => setView(n.key)}>
            <Icon name={n.icon} size={19} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <button className="navitem navitem--logout" onClick={onLogout}>
        <Icon name="logout" size={19} />
        <span>Cerrar sesión</span>
      </button>
    </aside>
  );
}

/* ============================================================
   TOPBAR
   ============================================================ */
function Topbar({ onToggle, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <header className="topbar">
      <button className="iconbtn" onClick={onToggle} aria-label="Menú">
        <Icon name="menu" size={22} />
      </button>
      <div className="topbar__spacer"></div>
      <div className="usermenu" ref={ref}>
        <button className="usermenu__btn" onClick={() => setOpen(!open)}>
          <img className="usermenu__avatar" src="assets/avatar-admin.png" alt="Administrador" />
          <span>Administrador</span>
          <Icon name="chevron" size={16} />
        </button>
        {open && (
          <div className="usermenu__pop">
            <button className="usermenu__item">Mi perfil</button>
            <button className="usermenu__item">Configuración</button>
            <div className="usermenu__sep"></div>
            <button className="usermenu__item usermenu__item--red" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

Object.assign(window, { Icon, Wordmark, Login, Sidebar, Topbar, NAV });
