"use client";

import { useActionState, useEffect, useRef } from "react";
import { addItem, type AddItemState } from "@/app/inventory/actions";
import { FormMessage } from "@/components/FormMessage";
import { ITEM_CATEGORIES } from "@/lib/validation";

const INITIAL_STATE: AddItemState = {};

export function AddItemForm() {
  const [state, formAction, isPending] = useActionState(addItem, INITIAL_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success && state.submissionId) {
      formRef.current?.reset();
    }
  }, [state.success, state.submissionId]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">Add New Item</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add a product to the inventory catalog. All inputs are validated on
          the server.
        </p>
      </div>

      {state.error && (
        <FormMessage type="error" message={state.error} className="mb-4" />
      )}
      {state.success && state.message && (
        <FormMessage type="success" message={state.message} className="mb-4" />
      )}

      <form ref={formRef} action={formAction} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Name */}
          <div className="lg:col-span-2">
            <label
              htmlFor="item-name"
              className="block text-sm font-medium text-slate-700"
            >
              Item Name <span className="text-red-600">*</span>
            </label>
            <input
              id="item-name"
              name="name"
              type="text"
              required
              maxLength={100}
              placeholder="e.g. Dell UltraSharp 27 Monitor"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {state.fieldErrors?.name && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {state.fieldErrors.name}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="item-category"
              className="block text-sm font-medium text-slate-700"
            >
              Category <span className="text-red-600">*</span>
            </label>
            <select
              id="item-category"
              name="category"
              defaultValue=""
              required
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="" disabled>
                Select a category
              </option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {state.fieldErrors?.category && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {state.fieldErrors.category}
              </p>
            )}
          </div>

          {/* Quantity & Price split inside 4th col or separate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="item-quantity"
                className="block text-sm font-medium text-slate-700"
              >
                Qty <span className="text-red-600">*</span>
              </label>
              <input
                id="item-quantity"
                name="quantity"
                type="number"
                min={0}
                step={1}
                required
                placeholder="0"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {state.fieldErrors?.quantity && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {state.fieldErrors.quantity}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="item-price"
                className="block text-sm font-medium text-slate-700"
              >
                Price ($) <span className="text-red-600">*</span>
              </label>
              <input
                id="item-price"
                name="price"
                type="number"
                min={0}
                step="0.01"
                required
                placeholder="0.00"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {state.fieldErrors?.price && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {state.fieldErrors.price}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="item-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="item-description"
            name="description"
            rows={2}
            maxLength={500}
            placeholder="Optional specifications, model number, or storage location..."
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {state.fieldErrors?.description && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {state.fieldErrors.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Saving item..." : "Add Item"}
          </button>
        </div>
      </form>
    </section>
  );
}
