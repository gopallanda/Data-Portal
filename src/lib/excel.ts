/**
 * Excel/CSV File Processing — accepts ANY column headers.
 * Row 1 = headers, remaining rows = data.
 */
import * as XLSX from "xlsx";

export interface ParsedFile {
  headers: string[];
  rows: Record<string, string>[];
  errors: string[];
}

function normalizeHeader(header: string): string {
  return String(header)
    .replace(/^\uFEFF/, "")
    .trim()
    .replace(/\s+/g, " ");
}

function readWorkbook(buffer: ArrayBuffer, fileName?: string) {
  const isCsv = fileName?.toLowerCase().endsWith(".csv");
  return XLSX.read(buffer, {
    type: "array",
    raw: false,
    codepage: 65001,
    ...(isCsv ? { FS: detectDelimiter(buffer) } : {}),
  });
}

function detectDelimiter(buffer: ArrayBuffer): string {
  const text = new TextDecoder("utf-8").decode(buffer.slice(0, 2000));
  const firstLine = text.split(/\r?\n/)[0] || "";
  const commas = (firstLine.match(/,/g) || []).length;
  const semicolons = (firstLine.match(/;/g) || []).length;
  return semicolons > commas ? ";" : ",";
}

/**
 * Parse any Excel/CSV file — uses whatever columns exist in row 1.
 */
export function parseExcelFile(
  buffer: ArrayBuffer,
  fileName?: string
): ParsedFile {
  const errors: string[] = [];

  const workbook = readWorkbook(buffer, fileName);
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    return { headers: [], rows: [], errors: ["File contains no sheets"] };
  }

  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  if (matrix.length === 0) {
    return { headers: [], rows: [], errors: ["File is empty"] };
  }

  const headerRow = matrix[0].map((cell) => normalizeHeader(String(cell)));
  const headers = headerRow.filter((h) => h.length > 0);

  if (headers.length === 0) {
    return {
      headers: [],
      rows: [],
      errors: ["No column headers found in row 1. Add a header row to your file."],
    };
  }

  const rows: Record<string, string>[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const row = matrix[i];
    if (!row || row.every((cell) => String(cell).trim() === "")) continue;

    const record: Record<string, string> = {};
    let hasData = false;

    headers.forEach((header, index) => {
      const value = String(row[index] ?? "").trim();
      record[header] = value;
      if (value) hasData = true;
    });

    if (hasData) {
      rows.push(record);
    } else {
      errors.push(`Row ${i + 1}: skipped (empty)`);
    }
  }

  if (rows.length === 0) {
    errors.push("No data rows found. Add at least one row below the header.");
  }

  return { headers, rows, errors };
}

export function isValidFileType(fileName: string): boolean {
  const ext = fileName.split(".").pop()?.toLowerCase();
  return ["xlsx", "xls", "csv"].includes(ext || "");
}
