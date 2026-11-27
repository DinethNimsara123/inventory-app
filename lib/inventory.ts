import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  description: string;
  createdAt: string;
  createdBy: string;
}

export interface NewInventoryItemInput {
  name: string;
  category: string;
  quantity: number;
  price: number;
  description: string;
  createdBy: string;
}

const VERCEL_TMP_DATA_DIR = "/tmp/data";

/**
 * Simple in-process promise chain used as a write lock so concurrent
 * mutations never interleave reads/writes and corrupt inventory.json.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(operation: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(operation, operation);
  writeQueue = next.catch(() => undefined);
  return next;
}

/**
 * Resolves the active path to inventory.json.
 * Uses DATA_DIR (default ./data). When running on Vercel, the project directory
 * is read-only, so on first access we copy seed files from ./data into /tmp/data.
 */
async function resolveInventoryFilePath(): Promise<string> {
  const sourceDir = path.resolve(
    process.cwd(),
    process.env.DATA_DIR || "./data"
  );
  const sourceFile = path.join(sourceDir, "inventory.json");

  if (process.env.VERCEL) {
    const tmpFile = path.join(VERCEL_TMP_DATA_DIR, "inventory.json");
    try {
      await fs.access(tmpFile);
    } catch {
      await fs.mkdir(VERCEL_TMP_DATA_DIR, { recursive: true });
      try {
        await fs.copyFile(sourceFile, tmpFile);
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") {
          await fs.writeFile(tmpFile, "[]\n", "utf8");
        } else {
          throw err;
        }
      }
    }
    return tmpFile;
  }

  return sourceFile;
}

/**
 * Reads and parses all items from inventory.json.
 * Creates an empty [] file if the file does not exist yet.
 */
async function readInventoryFile(): Promise<{
  filePath: string;
  items: InventoryItem[];
}> {
  const filePath = await resolveInventoryFilePath();

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error(
        "Inventory storage file is corrupted: expected a JSON array."
      );
    }
    return { filePath, items: parsed as InventoryItem[] };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await atomicWriteJson(filePath, []);
      return { filePath, items: [] };
    }
    if (err instanceof SyntaxError) {
      throw new Error(
        "Inventory storage file contains invalid JSON and could not be read."
      );
    }
    throw err;
  }
}

/**
 * Writes JSON atomically by writing to a unique temp file in the same
 * directory first, then renaming it over the target file.
 */
async function atomicWriteJson(
  filePath: string,
  data: InventoryItem[]
): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(
    dir,
    `.inventory.${crypto.randomUUID()}.tmp`
  );
  const payload = JSON.stringify(data, null, 2) + "\n";

  try {
    await fs.writeFile(tempPath, payload, "utf8");
    await fs.rename(tempPath, filePath);
  } catch (err) {
    await fs.unlink(tempPath).catch(() => undefined);
    throw err;
  }
}

/**
 * Returns all inventory items sorted from newest to oldest.
 */
export async function getAllItems(): Promise<InventoryItem[]> {
  const { items } = await readInventoryFile();
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Looks up a single inventory item by its UUID.
 */
export async function getItemById(id: string): Promise<InventoryItem | null> {
  const { items } = await readInventoryFile();
  return items.find((item) => item.id === id) ?? null;
}

/**
 * Appends a new inventory item with a guaranteed unique UUID and ISO timestamp.
 */
export async function addItem(
  input: NewInventoryItemInput
): Promise<InventoryItem> {
  return withWriteLock(async () => {
    const { filePath, items } = await readInventoryFile();

    let id = crypto.randomUUID();
    while (items.some((existing) => existing.id === id)) {
      id = crypto.randomUUID();
    }

    const newItem: InventoryItem = {
      id,
      name: input.name,
      category: input.category,
      quantity: input.quantity,
      price: input.price,
      description: input.description,
      createdAt: new Date().toISOString(),
      createdBy: input.createdBy,
    };

    const updated = [...items, newItem];
    await atomicWriteJson(filePath, updated);
    return newItem;
  });
}

/**
 * Removes an inventory item by ID. Returns true if deleted, false if not found.
 */
export async function deleteItem(id: string): Promise<boolean> {
  return withWriteLock(async () => {
    const { filePath, items } = await readInventoryFile();
    const filtered = items.filter((item) => item.id !== id);

    if (filtered.length === items.length) {
      return false;
    }

    await atomicWriteJson(filePath, filtered);
    return true;
  });
}
