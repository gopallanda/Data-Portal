import { UploadForm } from "@/components/admin/UploadForm";

export const metadata = { title: "Upload Data - Data Portal" };

export default function UploadPage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Upload Data</h1>
      <p className="mb-6 text-sm text-gray-500">
        Upload Excel (.xlsx) or CSV files to import records into PostgreSQL.
      </p>
      <UploadForm />
    </div>
  );
}
