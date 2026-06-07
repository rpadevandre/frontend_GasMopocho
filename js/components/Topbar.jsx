function Topbar({ onToggle, onLogout }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);

  React.useEffect(() => {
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
