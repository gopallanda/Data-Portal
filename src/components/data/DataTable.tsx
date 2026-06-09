"use client";

import type { UploadedRecord } from "@/types";

interface DataTableProps {
  records: UploadedRecord[];
  columns: string[];
  showActions?: boolean;
  onDelete?: (id: string) => void;
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  onSelectAll?: (ids: string[]) => void;
}

/** Dynamic data table — columns come from uploaded CSV headers */
export function DataTable({
  records,
  columns,
  showActions = false,
  onDelete,
  selectedIds = [],
  onSelect,
  onSelectAll,
}: DataTableProps) {
  if (records.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">
        No records found.
      </div>
    );
  }

  const displayColumns = columns.length > 0
    ? columns
    : Object.keys(records[0]?.row_data || {});

  const allIds = records.map((r) => r.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

  const getLabel = (record: UploadedRecord) =>
    record.row_data[displayColumns[0]] || record.id.slice(0, 8);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            {showActions && onSelectAll && (
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll(allSelected ? [] : allIds)}
                  aria-label="Select all records"
                  className="rounded"
                />
              </th>
            )}
            {displayColumns.map((col) => (
              <th key={col} className="px-4 py-3 font-medium text-gray-600">
                {col}
              </th>
            ))}
            <th className="px-4 py-3 font-medium text-gray-600">Uploaded</th>
            {showActions && (
              <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {records.map((record) => (
            <tr key={record.id} className="hover:bg-gray-50">
              {showActions && onSelect && (
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(record.id)}
                    onChange={() => onSelect(record.id)}
                    aria-label={`Select record ${getLabel(record)}`}
                    className="rounded"
                  />
                </td>
              )}
              {displayColumns.map((col) => (
                <td
                  key={col}
                  className="max-w-xs truncate px-4 py-3 text-gray-700"
                  title={record.row_data[col] || ""}
                >
                  {record.row_data[col] || "—"}
                </td>
              ))}
              <td className="px-4 py-3 text-gray-500">
                {new Date(record.created_at).toLocaleDateString()}
              </td>
              {showActions && onDelete && (
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onDelete(record.id)}
                    aria-label={`Delete record ${getLabel(record)}`}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
