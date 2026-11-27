import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DeleteButton } from "@/components/DeleteButton";
import { RoleBadge } from "@/components/RoleBadge";
import { getSession, isAdmin } from "@/lib/auth";
import { getItemById } from "@/lib/inventory";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function InventoryItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const item = await getItemById(id);

  if (!item) {
    notFound();
  }

  const adminUser = isAdmin(session);
  const lowStock = item.quantity < 10;
  const criticalStock = item.quantity <= 5;
  const totalValue = item.quantity * item.price;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb / Back link */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
        >
          <span aria-hidden="true">&larr;</span>
          Back to Inventory
        </Link>
        <RoleBadge role={session.role} />
      </div>

      {/* Item Details Card */}
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="inline-flex rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {item.category}
              </span>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {item.name}
              </h1>
              <p className="mt-1 font-mono text-xs text-slate-500">
                ID: {item.id}
              </p>
            </div>

            {adminUser && (
              <div className="shrink-0">
                <DeleteButton
                  itemId={item.id}
                  itemName={item.name}
                  variant="full"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Metrics row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Quantity on Hand
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {item.quantity}
                </span>
                {lowStock && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      criticalStock
                        ? "border-red-200 bg-red-100 text-red-800"
                        : "border-amber-200 bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.quantity === 0 ? "Out of stock" : "Low stock"}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Unit Price
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(item.price)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Total Stock Value
              </p>
              <p className="mt-2 text-2xl font-bold text-indigo-600 tabular-nums">
                {formatCurrency(totalValue)}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Description
            </h2>
            <p className="mt-2 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
              {item.description || "No description provided for this item."}
            </p>
          </div>

          {/* Audit metadata */}
          <dl className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Created By
              </dt>
              <dd className="mt-1 font-medium text-slate-900">
                {item.createdBy}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Created At
              </dt>
              <dd className="mt-1 font-medium text-slate-900">
                {formatDateTime(item.createdAt)}
              </dd>
            </div>
          </dl>
        </div>
      </article>
    </div>
  );
}
