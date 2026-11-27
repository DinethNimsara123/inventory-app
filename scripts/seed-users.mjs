import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";

/**
 * Generates bcrypt password hashes for the two seeded accounts (admin and user)
 * and writes them to data/users.json.
 *
 * Run with: node scripts/seed-users.mjs
 */
async function main() {
  const dataDir = path.resolve(process.cwd(), process.env.DATA_DIR || "./data");
  await fs.mkdir(dataDir, { recursive: true });

  const saltRounds = 10;
  const adminHash = await bcrypt.hash("Admin@123", saltRounds);
  const userHash = await bcrypt.hash("User@123", saltRounds);

  const users = [
    {
      id: "b7e2f4a1-8c3d-4e9b-a1f2-100000000001",
      name: "Alice Morgan",
      email: "admin@inventory.com",
      role: "admin",
      passwordHash: adminHash,
      createdAt: "2026-01-10T09:00:00.000Z",
    },
    {
      id: "b7e2f4a1-8c3d-4e9b-a1f2-100000000002",
      name: "Sam Taylor",
      email: "user@inventory.com",
      role: "user",
      passwordHash: userHash,
      createdAt: "2026-01-10T09:05:00.000Z",
    },
  ];

  const usersPath = path.join(dataDir, "users.json");
  await fs.writeFile(usersPath, JSON.stringify(users, null, 2) + "\n", "utf8");
  console.log(`Seeded ${users.length} users into ${usersPath}`);
}

main().catch((err) => {
  console.error("Failed to seed users:", err);
  process.exit(1);
});
