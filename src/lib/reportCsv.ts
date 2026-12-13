// Builds the CSV behind each report's Export button.

type Cell = string | number | null | undefined;

function cell(value: Cell): string {
  let text = value == null ? "" : String(value);
  // Stop spreadsheet apps from running a value as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(rows: Cell[][]): string {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export const REPORT_SCOPE: Record<string, { days: number; minScore: number }> = {
  rep1: { days: 1, minScore: 61 },
  rep2: { days: 7, minScore: 0 },
  rep3: { days: 30, minScore: 0 },
  rep4: { days: 30, minScore: 0 },
  rep5: { days: 30, minScore: 61 },
  rep6: { days: 30, minScore: 0 },
};
