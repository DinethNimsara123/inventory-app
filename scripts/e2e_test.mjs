// E2E test placed inside the app directory so it can resolve jose from node_modules
import { SignJWT } from "jose";
import fs from "node:fs";
import path from "node:path";

const APP = process.cwd();
const BASE = "http://localhost:3001";
const INVENTORY_FILE = path.join(APP, "data/inventory.json");

const envRaw = fs.readFileSync(path.join(APP, ".env.local"), "utf8");
const JWT_SECRET = envRaw.match(/^JWT_SECRET=(.+)$/m)[1].trim();
const KEY = new TextEncoder().encode(JWT_SECRET);

const manifest = JSON.parse(
  fs.readFileSync(path.join(APP, ".next/server/server-reference-manifest.json"), "utf8")
);
const ACTION = {};
for (const [id, info] of Object.entries(manifest.node || {})) ACTION[info.exportedName] = id;

let pass = 0, fail = 0;
function ok(label, cond, detail) {
  if (cond) { console.log("PASS: " + label); pass++; }
  else { console.error("FAIL: " + label + (detail ? " | " + detail : "")); fail++; }
}

async function makeJwt(role, name, email, id) {
  return new SignJWT({ name, email, role })
    .setProtectedHeader({ alg: "HS256" }).setSubject(id).setIssuedAt().setExpirationTime("1d").sign(KEY);
}

const adminToken = await makeJwt("admin","Alice Morgan","admin@inventory.com","b7e2f4a1-8c3d-4e9b-a1f2-100000000001");
const userToken  = await makeJwt("user", "Sam Taylor",  "user@inventory.com", "b7e2f4a1-8c3d-4e9b-a1f2-100000000002");
const AC = "inventory_session=" + adminToken;
const UC = "inventory_session=" + userToken;

async function get(url, cookie) {
  return fetch(BASE + url, { redirect: "manual", headers: cookie ? { Cookie: cookie } : {} });
}
async function action(name, body, cookie, isJson) {
  const h = { Accept: "text/x-component", "Next-Action": ACTION[name], Cookie: cookie };
  if (isJson) h["Content-Type"] = "text/plain;charset=UTF-8";
  return fetch(BASE + "/inventory", { method: "POST", headers: h, body: isJson ? JSON.stringify(body) : body, redirect: "manual" });
}
async function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
function readItems() { return JSON.parse(fs.readFileSync(INVENTORY_FILE, "utf8")); }

// --- 1. VISITOR PROTECTION ---
console.log("\n--- 1. Visitor Protection ---");
const r1 = await get("/");
ok("GET / = 200", r1.status === 200, "got " + r1.status);
const r2 = await get("/dashboard");
ok("/dashboard -> 3xx", r2.status >= 300 && r2.status < 400, "got " + r2.status);
ok("/dashboard Location -> /login", (r2.headers.get("location") || "").includes("login"), r2.headers.get("location"));
const r3 = await get("/inventory");
ok("/inventory -> 3xx", r3.status >= 300 && r3.status < 400, "got " + r3.status);
ok("/inventory Location -> /login", (r3.headers.get("location") || "").includes("login"), r3.headers.get("location"));

// --- 2. AUTHENTICATED → /login REDIRECT ---
console.log("\n--- 2. Auth redirects ---");
const r4 = await get("/login", AC);
ok("Admin /login -> /dashboard (3xx)", r4.status >= 300 && r4.status < 400, "got " + r4.status);
ok("Location has /dashboard", (r4.headers.get("location") || "").includes("dashboard"), r4.headers.get("location"));

// --- 3. DASHBOARD CONTENT ---
console.log("\n--- 3. Dashboard content ---");
const r5a = await get("/dashboard", AC);
ok("Admin /dashboard = 200", r5a.status === 200);
const dba = await r5a.text();
ok("Admin dashboard: Alice Morgan", dba.includes("Alice Morgan"));
ok("Admin dashboard: role=admin", dba.includes("admin"));
ok("Admin dashboard: stat cards", dba.includes("Total Items") || dba.includes("Total Stock") || dba.includes("stat"));

const r5u = await get("/dashboard", UC);
ok("User /dashboard = 200", r5u.status === 200);
const dbu = await r5u.text();
ok("User dashboard: Sam Taylor", dbu.includes("Sam Taylor"));
ok("User dashboard: role=user", dbu.includes("user"));

// --- 4. NOT-FOUND ---
console.log("\n--- 4. Item not-found page ---");
const r6 = await get("/inventory/xyz", AC);
ok("GET /inventory/xyz = 404", r6.status === 404, "got " + r6.status);
const nfb = await r6.text();
ok("Friendly not-found message", nfb.includes("does not exist") || nfb.includes("not found") || nfb.includes("Not Found"), nfb.slice(0,200));

// --- 5. ADMIN addItem ---
console.log("\n--- 5. Admin addItem ---");
const countBefore = readItems().length;
const fd = new FormData();
fd.append("1_name", "Test Widget Pro");
fd.append("1_category", "Electronics");
fd.append("1_quantity", "15");
fd.append("1_price", "79.99");
fd.append("1_description", "E2E test item");
fd.append("0", '["$undefined"]');
const r7 = await action("addItem", fd, AC, false);
ok("addItem = 200", r7.status === 200, "got " + r7.status);
const addBody = await r7.text();
ok("addItem success=true", addBody.includes('"success":true'), addBody.slice(0,200));
await wait(500);
const after7 = readItems();
const newItem = after7.find(i => i.name === "Test Widget Pro");
ok("Item persisted in inventory.json", Boolean(newItem), JSON.stringify(newItem || null));
ok("Count +1", after7.length === countBefore + 1, "before=" + countBefore + " after=" + after7.length);
ok("createdBy = Alice Morgan", newItem?.createdBy === "Alice Morgan", newItem?.createdBy);

// --- 6. ITEM DETAIL ---
console.log("\n--- 6. Item detail ---");
if (newItem) {
  const r8a = await get("/inventory/" + newItem.id, AC);
  ok("Admin detail = 200", r8a.status === 200);
  const detA = await r8a.text();
  ok("Detail has item name", detA.includes("Test Widget Pro"));
  ok("Detail has createdBy", detA.includes("Alice Morgan"));
  ok("Admin detail has Delete button", detA.includes("Delete"));

  const r8u = await get("/inventory/" + newItem.id, UC);
  ok("User detail = 200", r8u.status === 200);
  const detU = await r8u.text();
  // The server-rendered page omits the DeleteButton entirely for non-admins
  ok("User detail: NO Delete button rendered", !detU.includes('aria-label="Delete Test Widget Pro"'), "Delete found in user view!");
}

// --- 7. USER addItem (allowed) ---
console.log("\n--- 7. User addItem (allowed) ---");
const ufd = new FormData();
ufd.append("1_name", "User E2E Lamp");
ufd.append("1_category", "Furniture");
ufd.append("1_quantity", "20");
ufd.append("1_price", "35.00");
ufd.append("1_description", "Added by normal user");
ufd.append("0", '["$undefined"]');
const r9 = await action("addItem", ufd, UC, false);
ok("User addItem = 200", r9.status === 200);
const userAddBody = await r9.text();
ok("User addItem success=true", userAddBody.includes('"success":true'), userAddBody.slice(0,200));
await wait(500);
const after9 = readItems();
const userItem = after9.find(i => i.name === "User E2E Lamp");
ok("User item persisted", Boolean(userItem));
ok("User item createdBy = Sam Taylor", userItem?.createdBy === "Sam Taylor", userItem?.createdBy);

// --- 8. USER deleteItem REJECTED (RBAC) ---
console.log("\n--- 8. User deleteItem REJECTED (RBAC enforcement) ---");
const target = newItem || after9[0];
const r10 = await action("deleteItem", [target.id], UC, true);
const userDelBody = await r10.text();
ok("User deleteItem HTTP=200 (error response)", r10.status === 200, "got " + r10.status);
ok("Body: 'Only admins can delete items'", userDelBody.includes("Only admins can delete items"), userDelBody.slice(0,300));
await wait(400);
const stillHas = readItems().find(i => i.id === target.id);
ok("Item NOT deleted (RBAC blocked)", Boolean(stillHas));

// --- 9. ADMIN deleteItem SUCCEEDS ---
console.log("\n--- 9. Admin deleteItem ---");
if (newItem) {
  const r11 = await action("deleteItem", [newItem.id], AC, true);
  ok("Admin deleteItem = 303", r11.status === 303, "got " + r11.status);
  const loc = r11.headers.get("x-action-redirect") || r11.headers.get("location") || "";
  ok("Redirects to /inventory", loc.includes("/inventory"), loc);
  await wait(500);
  ok("Test Widget Pro removed", !readItems().find(i => i.name === "Test Widget Pro"));
}
// Clean up user item too
if (userItem) {
  await action("deleteItem", [userItem.id], AC, true);
  await wait(400);
}
const finalItems = readItems();
ok("Count back to original " + countBefore, finalItems.length === countBefore, "got " + finalItems.length);
ok("Data persists to disk (all items have id+name)", finalItems.every(i => i.id && i.name));

// --- 10. VALIDATION ---
console.log("\n--- 10. Server-side validation ---");
const bfd = new FormData();
bfd.append("1_name", "");
bfd.append("1_category", "");
bfd.append("1_quantity", "not-a-number");
bfd.append("1_price", "-5");
bfd.append("0", '["$undefined"]');
const r12 = await action("addItem", bfd, AC, false);
const valBody = await r12.text();
ok("Validation rejects empty+bad fields", valBody.includes("fieldErrors"), valBody.slice(0,300));

// --- 11. LOGIN: wrong password error ---
console.log("\n--- 11. Login validation ---");
const lfd = new FormData();
lfd.append("1_email", "admin@inventory.com");
lfd.append("1_password", "WrongPass999");
lfd.append("0", '["$undefined"]');
const lr = await fetch(BASE + "/login", {
  method: "POST",
  headers: { Accept: "text/x-component", "Next-Action": ACTION.loginAction },
  body: lfd,
  redirect: "manual",
});
const lrBody = await lr.text();
ok("Wrong password: error returned", lrBody.includes("Invalid email or password"), lrBody.slice(0,200));
ok("Wrong password: NOT 303", lr.status !== 303, "got " + lr.status);

// --- SUMMARY ---
console.log("\n==================================================");
console.log("RESULTS: " + pass + " PASSED, " + fail + " FAILED");
if (fail === 0) console.log("ALL TESTS PASSED - E2E verification complete!");
else console.error(fail + " TEST(S) FAILED");
process.exit(fail > 0 ? 1 : 0);
