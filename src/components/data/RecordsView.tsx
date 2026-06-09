"use client";

/**
 * RecordsView - Client Component
 *
 * Handles search, pagination, and optional delete actions
 * for the uploaded records table.
 */
import { useState, useTransition, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DataTable } from "./DataTable";
import { SearchBar } from "./SearchBar";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { deleteRecord, deleteRecords } from "@/actions/data";
import type { PaginatedResult, UploadedRecord } from "@/types";

interface RecordsViewProps {
  initialData: PaginatedResult<UploadedRecord>;
  showActions?: boolean;
}

export function RecordsView({ initialData, showActions = false }: RecordsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const updateParams = useCallback(
    (page: number, searchTerm: string) => {
      const params = new URLSearchParams();
      if (page > 1) params.set("page", String(page));
      if (searchTerm) params.set("search", searchTerm);
      const query = params.toString();
      startTransition(() => {
        router.push(`${window.location.pathname}${query ? `?${query}` : ""}`);
      });
    },
    [router]
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    updateParams(1, value);
  };

  const handlePageChange = (page: number) => {
    updateParams(page, search);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    await deleteRecord(id);
    router.refresh();
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Delete ${selectedIds.length} selected records?`)) return;
    await deleteRecords(selectedIds);
    setSelectedIds([]);
    router.refresh();
  };

  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <SearchBar value={search} onChange={handleSearch} />
        </div>
        {showActions && selectedIds.length > 0 && (
          <Button variant="danger" onClick={handleBulkDelete} loading={isPending}>
            Delete Selected ({selectedIds.length})
          </Button>
        )}
      </div>

      <div className={`card p-0 overflow-hidden ${isPending ? "opacity-60" : ""}`}>
        <DataTable
          records={initialData.data}
          columns={initialData.columns}
          showActions={showActions}
          onDelete={showActions ? handleDelete : undefined}
          selectedIds={selectedIds}
          onSelect={showActions ? handleSelect : undefined}
          onSelectAll={showActions ? setSelectedIds : undefined}
        />
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          Showing {initialData.data.length} of {initialData.total} records
        </span>
        <Pagination
          currentPage={initialData.page}
          totalPages={initialData.totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
