export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`fixed bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-xl px-4 py-3 text-sm shadow-lg ${
        toast.type === "error" ? "bg-red-700 text-white" : "bg-ink text-white"
      }`}
    >
      {toast.message}
    </div>
  );
}
