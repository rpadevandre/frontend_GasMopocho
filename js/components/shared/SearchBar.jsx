function SearchBar({ placeholder, value, onChange }) {
  return (
    <div className="toolbar">
      <div className="searchbox">
        <Icon name="search" size={18} />
        <input placeholder={placeholder} value={value} onChange={onChange} />
      </div>
    </div>
  );
}
