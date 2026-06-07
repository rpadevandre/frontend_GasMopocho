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
