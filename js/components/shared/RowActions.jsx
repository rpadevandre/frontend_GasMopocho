function RowActions({ onView, onEdit, onDelete }) {
  return (
    <div className="rowactions">
      {onView && <button className="act act--view" title="Ver" onClick={onView}><Icon name="eye" size={16} /></button>}
      <button className="act act--edit" title="Editar" onClick={onEdit}><Icon name="pencil" size={16} /></button>
      <button className="act act--del" title="Eliminar" onClick={onDelete}><Icon name="trash" size={16} /></button>
    </div>
  );
}
