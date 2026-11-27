export interface ValidatedItemInput {
  name: string;
  category: string;
  quantity: number;
  price: number;
  description: string;
}

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export type ValidationResult<T, K extends string = string> =
  | { success: true; data: T }
  | { success: false; errors: FieldErrors<K> };

export const ITEM_CATEGORIES = [
  "Electronics",
  "Peripherals",
  "Networking",
  "Furniture",
  "Office Supplies",
  "Storage",
  "Other",
] as const;

const MAX_NAME_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_QUANTITY = 1_000_000;
const MAX_PRICE = 10_000_000;

/**
 * Validates and sanitizes new inventory item input from FormData on the server.
 * Never trusts client-side HTML attributes alone.
 */
export function validateItemInput(
  formData: FormData
): ValidationResult<
  ValidatedItemInput,
  "name" | "category" | "quantity" | "price" | "description"
> {
  const errors: FieldErrors<
    "name" | "category" | "quantity" | "price" | "description"
  > = {};

  const rawName = String(formData.get("name") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "").trim();
  const rawQuantity = String(formData.get("quantity") ?? "").trim();
  const rawPrice = String(formData.get("price") ?? "").trim();
  const rawDescription = String(formData.get("description") ?? "").trim();

  if (!rawName) {
    errors.name = "Item name is required.";
  } else if (rawName.length > MAX_NAME_LENGTH) {
    errors.name = `Item name must be at most ${MAX_NAME_LENGTH} characters.`;
  }

  if (!rawCategory) {
    errors.category = "Category is required.";
  } else if (rawCategory.length > MAX_CATEGORY_LENGTH) {
    errors.category = `Category must be at most ${MAX_CATEGORY_LENGTH} characters.`;
  }

  let parsedQuantity = 0;
  if (!rawQuantity) {
    errors.quantity = "Quantity is required.";
  } else if (!/^\d+$/.test(rawQuantity)) {
    errors.quantity = "Quantity must be a non-negative whole number.";
  } else {
    parsedQuantity = Number(rawQuantity);
    if (!Number.isSafeInteger(parsedQuantity) || parsedQuantity < 0) {
      errors.quantity = "Quantity must be a valid non-negative integer.";
    } else if (parsedQuantity > MAX_QUANTITY) {
      errors.quantity = `Quantity cannot exceed ${MAX_QUANTITY.toLocaleString()}.`;
    }
  }

  let parsedPrice = 0;
  if (!rawPrice) {
    errors.price = "Price is required.";
  } else {
    parsedPrice = Number(rawPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      errors.price = "Price must be a non-negative number.";
    } else if (parsedPrice > MAX_PRICE) {
      errors.price = `Price cannot exceed $${MAX_PRICE.toLocaleString()}.`;
    } else {
      parsedPrice = Math.round(parsedPrice * 100) / 100;
    }
  }

  if (rawDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      name: rawName,
      category: rawCategory,
      quantity: parsedQuantity,
      price: parsedPrice,
      description: rawDescription,
    },
  };
}

/**
 * Validates login form fields before looking up users or checking password hashes.
 */
export function validateLoginInput(
  formData: FormData
): ValidationResult<{ email: string; password: string }, "email" | "password"> {
  const errors: FieldErrors<"email" | "password"> = {};
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: { email, password } };
}
