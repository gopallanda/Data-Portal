import { getRecords } from "@/actions/data";
import { RecordsView } from "@/components/data/RecordsView";

export const metadata = { title: "Manage Data - Data Portal" };

export default async function ManageDataPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const records = await getRecords(page, search);

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Manage Data</h1>
      <p className="mb-6 text-sm text-gray-500">
        View, search, and delete uploaded records.
      </p>
      <RecordsView initialData={records} showActions />
    </div>
  );
}
