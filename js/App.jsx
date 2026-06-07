const VIEWS = {
  clientes:   ClientesView,
  inventario: InventarioView,
  ventas:     VentasView,
};

function App() {
  const [logged,    setLogged]    = React.useState(false);
  const [view,      setView]      = React.useState("ventas");
  const [collapsed, setCollapsed] = React.useState(false);

  const handleLogin  = (token) => { localStorage.setItem("gm_token", token); setLogged(true); };
  const handleLogout = ()      => { localStorage.removeItem("gm_token");      setLogged(false); };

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
