import Link from "next/link";

export default function InventoryItemNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
        Item Not Found
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Inventory item does not exist
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
        The item you are looking for may have been deleted by an administrator,
        or the ID in the URL is invalid.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/inventory"
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Return to Inventory
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
