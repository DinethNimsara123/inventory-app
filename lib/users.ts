import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";

export type UserRole = "admin" | "user";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<UserRecord, "passwordHash">;

const VERCEL_TMP_DATA_DIR = "/tmp/data";

/**
 * Resolves the path to users.json.
 * On Vercel (where the deployment bundle is read-only), copies seed data from
 * ./data into /tmp/data on first access so reads stay consistent with inventory.json.
 */
async function resolveUsersFilePath(): Promise<string> {
  const sourceDir = path.resolve(
    process.cwd(),
    process.env.DATA_DIR || "./data"
  );
  const sourceFile = path.join(sourceDir, "users.json");

  if (process.env.VERCEL) {
    const tmpFile = path.join(VERCEL_TMP_DATA_DIR, "users.json");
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
 * Reads all user records from data/users.json.
 */
export async function getAllUsers(): Promise<UserRecord[]> {
  const filePath = await resolveUsersFilePath();

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Users data file is malformed (expected an array).");
    }
    return parsed as UserRecord[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    if (err instanceof SyntaxError) {
      throw new Error("Users data file contains invalid JSON.");
    }
    throw err;
  }
}

/**
 * Finds a user by email (case-insensitive).
 */
export async function findUserByEmail(
  email: string
): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const users = await getAllUsers();
  return (
    users.find((u) => u.email.trim().toLowerCase() === normalized) ?? null
  );
}

/**
 * Verifies email and plaintext password against the stored bcrypt hash.
 * Returns sanitized public user fields on success, or null on failure.
 */
export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<PublicUser | null> {
  const user = await findUserByEmail(email);
  if (!user || !user.passwordHash) {
    return null;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return null;
  }

  const { passwordHash: _ignored, ...publicUser } = user;
  void _ignored;
  return publicUser;
}
