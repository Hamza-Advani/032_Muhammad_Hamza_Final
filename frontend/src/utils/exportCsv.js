const COLUMNS = ["title", "description", "priority", "dueDate", "status", "createdAt"];

const escape = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Downloads the given tasks as a CSV file that opens in Excel. */
export function exportTasksToCsv(tasks) {
  const rows = [COLUMNS.join(","), ...tasks.map((task) => COLUMNS.map((key) => escape(task[key])).join(","))];
  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tasks-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
