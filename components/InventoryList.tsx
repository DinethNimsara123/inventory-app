import Link from "next/link";
import { DeleteButton } from "@/components/DeleteButton";
import type { InventoryItem } from "@/lib/inventory";

interface InventoryListProps {
  items: InventoryItem[];
  categories: string[];
  query: string;
  selectedCategory: string;
  canDelete: boolean;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function QuantityBadge({ quantity }: { quantity: number }) {
  if (quantity === 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-red-200 bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
        Out of stock (0)
      </span>
    );
  }
  if (quantity < 10) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        {quantity} &middot; Low
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      {quantity} in stock
    </span>
  );
}

export function InventoryList({
  items,
  categories,
  query,
  selectedCategory,
  canDelete,
}: InventoryListProps) {
  const hasFilters = Boolean(query || (selectedCategory && selectedCategory !== "all"));

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Search and Category Filter Bar */}
      <div className="border-b border-slate-200 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Inventory Catalog
            </h2>
            <p className="text-sm text-slate-500">
              Showing {items.length} {items.length === 1 ? "item" : "items"}
              {hasFilters ? " matching your filters" : ""}.
            </p>
          </div>

          <form
            method="GET"
            action="/inventory"
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative">
              <label htmlFor="search-q" className="sr-only">
                Search items by name
              </label>
              <input
                id="search-q"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search by item name..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-60"
              />
              <svg
                className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            <div>
              <label htmlFor="filter-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="filter-category"
                name="category"
                defaultValue={selectedCategory || "all"}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-44"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
              >
                Filter
              </button>
              {hasFilters && (
                <Link
                  href="/inventory"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Reset
                </Link>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Empty state */}
      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No inventory items found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {hasFilters
              ? "Try clearing your search or choosing another category."
              : "Use the Add New Item form above to add your first item."}
          </p>
          {hasFilters && (
            <Link
              href="/inventory"
              className="mt-4 inline-flex rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
            >
              Show all items
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-6 py-3.5">Item Name</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Quantity</th>
                  <th className="px-6 py-3.5 text-right">Unit Price</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="font-semibold text-indigo-600 transition hover:text-indigo-800 hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.description && (
                        <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <QuantityBadge quantity={item.quantity} />
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900 tabular-nums">
                      {formatPrice(item.price)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/inventory/${item.id}`}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          View
                        </Link>
                        {canDelete && (
                          <DeleteButton itemId={item.id} itemName={item.name} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Grid */}
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 md:hidden">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/inventory/${item.id}`}
                      className="text-base font-semibold text-indigo-600 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {item.category}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between">
                    <QuantityBadge quantity={item.quantity} />
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Link
                      href={`/inventory/${item.id}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      View Details
                    </Link>
                    {canDelete && (
                      <DeleteButton itemId={item.id} itemName={item.name} />
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
