interface FormMessageProps {
  type: "error" | "success" | "info";
  message?: string;
  className?: string;
}

const STYLES: Record<FormMessageProps["type"], string> = {
  error: "border-red-200 bg-red-50 text-red-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-indigo-200 bg-indigo-50 text-indigo-800",
};

export function FormMessage({
  type,
  message,
  className = "",
}: FormMessageProps) {
  if (!message) return null;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm font-medium ${STYLES[type]} ${className}`}
    >
      {message}
    </div>
  );
}
