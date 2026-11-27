"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireUser } from "@/lib/auth";
import {
  addItem as createInventoryItem,
  deleteItem as removeInventoryItem,
} from "@/lib/inventory";
import { validateItemInput } from "@/lib/validation";

export interface AddItemState {
  success?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: {
    name?: string;
    category?: string;
    quantity?: string;
    price?: string;
    description?: string;
  };
  submissionId?: number;
}

export interface DeleteItemResult {
  error?: string;
}

/**
 * Server Action: Adds a new inventory item.
 * Requires an authenticated session and runs full server-side validation.
 */
export async function addItem(
  _prevState: AddItemState,
  formData: FormData
): Promise<AddItemState> {
  let session;
  try {
    session = await requireUser();
  } catch {
    return {
      success: false,
      error: "You must be signed in to add inventory items.",
    };
  }

  const validation = validateItemInput(formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Please fix the validation errors below.",
      fieldErrors: validation.errors,
    };
  }

  try {
    const created = await createInventoryItem({
      ...validation.data,
      createdBy: session.name,
    });

    revalidatePath("/inventory");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Added "${created.name}" to inventory.`,
      submissionId: Date.now(),
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to save item. Please try again.",
    };
  }
}

/**
 * Server Action: Deletes an inventory item by ID.
 * Strictly enforces admin role on the server via requireAdmin() before deleting.
 * Normal users calling this action directly are rejected with "Only admins can delete items".
 */
export async function deleteItem(id: string): Promise<DeleteItemResult> {
  try {
    await requireAdmin("Only admins can delete items");
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Only admins can delete items",
    };
  }

  const trimmedId = String(id ?? "").trim();
  if (!trimmedId) {
    return { error: "Invalid item ID." };
  }

  try {
    const deleted = await removeInventoryItem(trimmedId);
    if (!deleted) {
      return { error: "Item not found or has already been deleted." };
    }
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to delete item. Please try again.",
    };
  }

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory?status=deleted");
}
