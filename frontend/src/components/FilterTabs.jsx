export default function FilterTabs({ value, onChange, counts }) {
  const tabs = [
    { id: "All", label: "All" },
    { id: "Pending", label: "Pending" },
    { id: "Done", label: "Done" },
  ];

  return (
    <div className="tabs" role="tablist" aria-label="Filter tasks by status">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          className={`tabs__tab ${value === tab.id ? "is-active" : ""}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          <span className="tabs__count">{counts[tab.id]}</span>
        </button>
      ))}
    </div>
  );
}
