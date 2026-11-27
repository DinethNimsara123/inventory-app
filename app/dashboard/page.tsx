import Link from "next/link";
import { redirect } from "next/navigation";
import { RoleBadge } from "@/components/RoleBadge";
import { StatCard } from "@/components/StatCard";
import { getSession, isAdmin } from "@/lib/auth";
import { getAllItems } from "@/lib/inventory";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const items = await getAllItems();

  const totalItems = items.length;
  const totalStockQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalInventoryValue = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const lowStockItems = items
    .filter((item) => item.quantity < 10)
    .sort((a, b) => a.quantity - b.quantity);
  const recentItems = items.slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {session.name}
            </h1>
            <RoleBadge role={session.role} />
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            {isAdmin(session)
              ? "Administrator access: you can view analytics, add items, and delete records."
              : "Staff user access: you can view analytics, browse inventory, and add new items."}
          </p>
        </div>

        <Link
          href="/inventory"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Manage Inventory
        </Link>
      </div>

      {/* Stat Cards */}
      <section aria-label="Inventory summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Items"
            value={totalItems}
            subtitle="Distinct SKUs in catalog"
            tone="indigo"
            icon={
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            }
          />

          <StatCard
            title="Total Stock Quantity"
            value={totalStockQuantity.toLocaleString()}
            subtitle="Total physical units"
            tone="slate"
            icon={
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            }
          />

          <StatCard
            title="Total Inventory Value"
            value={formatCurrency(totalInventoryValue)}
            subtitle="Sum of quantity × unit price"
            tone="emerald"
            icon={
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />

          <StatCard
            title="Low-Stock Alerts"
            value={lowStockItems.length}
            subtitle="Items with quantity under 10"
            tone="amber"
            icon={
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            }
          />
        </div>
      </section>

      {/* Two-column lists: Low Stock + Recently Added */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low-stock items (< 10) */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Low-Stock Items (&lt; 10 units)
              </h2>
              <p className="text-xs text-slate-500">
                Prioritize restocking items highlighted in red or amber.
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {lowStockItems.length} alerts
            </span>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              All inventory items are adequately stocked (10+ units).
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {lowStockItems.map((item) => {
                const critical = item.quantity <= 5;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50 ${
                      critical ? "bg-red-50/40" : "bg-amber-50/30"
                    }`}
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.category} &middot; {formatCurrency(item.price)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        critical
                          ? "border-red-200 bg-red-100 text-red-800"
                          : "border-amber-200 bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.quantity} left
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recently added items (last 5) */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recently Added Items
              </h2>
              <p className="text-xs text-slate-500">
                Latest 5 entries added to the catalog.
              </p>
            </div>
            <Link
              href="/inventory"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              View all &rarr;
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No items have been added yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {recentItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/inventory/${item.id}`}
                      className="block truncate text-sm font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Added by {item.createdBy} &middot;{" "}
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(item.price)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
