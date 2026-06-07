const NAV = [
  { key: "clientes",  label: "Clientes",  icon: "users" },
  { key: "inventario",label: "Inventario",icon: "box"   },
  { key: "ventas",    label: "Ventas",    icon: "cart"  },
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
