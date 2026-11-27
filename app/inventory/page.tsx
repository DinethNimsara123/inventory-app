import { redirect } from "next/navigation";
import { AddItemForm } from "@/components/AddItemForm";
import { FormMessage } from "@/components/FormMessage";
import { InventoryList } from "@/components/InventoryList";
import { RoleBadge } from "@/components/RoleBadge";
import { getSession, isAdmin } from "@/lib/auth";
import { getAllItems } from "@/lib/inventory";
import { ITEM_CATEGORIES } from "@/lib/validation";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { q = "", category = "all", status } = await searchParams;
  const trimmedQuery = q.trim().toLowerCase();
  const selectedCategory = category.trim();

  const allItems = await getAllItems();

  // Combine predefined categories with any existing item categories
  const categorySet = new Set<string>(ITEM_CATEGORIES);
  for (const item of allItems) {
    if (item.category) categorySet.add(item.category);
  }
  const categories = Array.from(categorySet);

  const filteredItems = allItems.filter((item) => {
    const matchesQuery =
      !trimmedQuery ||
      item.name.toLowerCase().includes(trimmedQuery) ||
      item.description.toLowerCase().includes(trimmedQuery);
    const matchesCategory =
      !selectedCategory ||
      selectedCategory === "all" ||
      item.category === selectedCategory;
    return matchesQuery && matchesCategory;
  });

  const adminUser = isAdmin(session);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Inventory Management
            </h1>
            <RoleBadge role={session.role} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Browse stock, search by name or category, and add new items.
            {!adminUser && " Deleting items is restricted to administrators."}
          </p>
        </div>
      </div>

      {status === "deleted" && (
        <FormMessage
          type="success"
          message="Inventory item deleted successfully."
        />
      )}

      {/* Add Item Form */}
      <AddItemForm />

      {/* Searchable, Filterable Table / Mobile Cards */}
      <InventoryList
        items={filteredItems}
        categories={categories}
        query={q}
        selectedCategory={selectedCategory}
        canDelete={adminUser}
      />
    </div>
  );
}
