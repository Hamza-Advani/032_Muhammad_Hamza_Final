import { CloseIcon, SearchIcon } from "./Icons.jsx";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <SearchIcon className="search__icon" />
      <input
        type="search"
        className="search__input"
        placeholder="Search tasks by title or description…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Search tasks"
      />
      {value && (
        <button type="button" className="search__clear" onClick={() => onChange("")} aria-label="Clear search">
          <CloseIcon width={16} height={16} />
        </button>
      )}
    </div>
  );
}
