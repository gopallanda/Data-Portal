"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { parseExcelFile, isValidFileType } from "@/lib/excel";
import { importRecords } from "@/actions/data";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function UploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);
    setParseErrors([]);
    setPreviewRows([]);
    setHeaders([]);
    setTotalRows(0);

    if (!isValidFileType(file.name)) {
      setError("Invalid file type. Please upload .xlsx, .xls, or .csv files.");
      return;
    }

    setFileName(file.name);
    const buffer = await file.arrayBuffer();
    const { headers: parsedHeaders, rows, errors } = parseExcelFile(buffer, file.name);

    if (errors.length > 0) {
      setParseErrors(errors);
    }

    if (rows.length === 0) return;

    setHeaders(parsedHeaders);
    setTotalRows(rows.length);
    setPreviewRows(rows.slice(0, 10));
  };

  const handleImport = async () => {
    if (totalRows === 0 || headers.length === 0) return;

    setLoading(true);
    setError(null);

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("File no longer available. Please select the file again.");
      setLoading(false);
      return;
    }

    const buffer = await file.arrayBuffer();
    const { headers: parsedHeaders, rows, errors } = parseExcelFile(buffer, file.name);

    if (rows.length === 0) {
      setError(errors[0] || "No valid rows to import.");
      setLoading(false);
      return;
    }

    const result = await importRecords(parsedHeaders, rows, fileName);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(`Successfully imported ${result.imported} records with ${parsedHeaders.length} columns!`);
      setPreviewRows([]);
      setHeaders([]);
      setTotalRows(0);
      setFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {error && <Alert type="error" message={error} />}
      {success && <Alert type="success" message={success} />}

      <div className="card">
        <h3 className="mb-4 text-lg font-semibold">Upload Excel/CSV File</h3>
        <p className="mb-4 text-sm text-gray-600">
          Upload <strong>any</strong> CSV or Excel file. Row 1 is treated as column headers —
          whatever columns your file has will be saved and shown to users.
        </p>
        <p className="mb-4 text-sm text-gray-500">
          Examples: <code className="rounded bg-gray-100 px-1">name, age, city</code> or{" "}
          <code className="rounded bg-gray-100 px-1">product, price, stock</code> — any structure works.
        </p>

        <label htmlFor="excel-upload" className="sr-only">
          Upload Excel or CSV file
        </label>
        <input
          id="excel-upload"
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          aria-label="Upload Excel or CSV file"
          className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
        />
      </div>

      {parseErrors.length > 0 && (
        <div className="card border-yellow-200 bg-yellow-50">
          <h4 className="mb-2 font-medium text-yellow-800">Parsing Notes</h4>
          <ul className="list-inside list-disc text-sm text-yellow-700">
            {parseErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {previewRows.length > 0 && (
        <div className="card overflow-hidden p-0">
          <div className="border-b border-gray-200 px-6 py-4">
            <h3 className="font-semibold">
              Preview: {fileName} ({previewRows.length} of {totalRows} rows)
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Detected columns: {headers.join(", ")}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {headers.map((col) => (
                    <th key={col} className="px-4 py-2 font-medium text-gray-600">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    {headers.map((col) => (
                      <td key={col} className="max-w-xs truncate px-4 py-2">
                        {row[col] || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-200 px-6 py-4">
            <Button onClick={handleImport} loading={loading}>
              Import {totalRows} Record{totalRows !== 1 ? "s" : ""} to Database
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
