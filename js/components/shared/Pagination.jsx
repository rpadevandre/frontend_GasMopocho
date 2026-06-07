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
