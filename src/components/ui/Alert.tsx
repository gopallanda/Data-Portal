type AlertType = "success" | "error" | "info";

interface AlertProps {
  type: AlertType;
  message: string;
}

const styles: Record<AlertType, string> = {
  success: "bg-green-50 border-green-200 text-green-800",
  error: "bg-red-50 border-red-200 text-red-800",
  info: "bg-blue-50 border-blue-200 text-blue-800",
};

export function Alert({ type, message }: AlertProps) {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>
      {message}
    </div>
  );
}
