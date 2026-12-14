/**
 * Quote a CSV cell and neutralise spreadsheet formulas.
 * A cell starting with = + - @ (or tab/CR) is executed by Excel/Sheets, so prefix it with '.
 */
export function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
