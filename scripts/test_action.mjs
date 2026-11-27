// Quick test: dev server action with valid JWT cookie - use correct field names
import { SignJWT } from "jose";

const BASE = "http://localhost:3001";
import fs from "node:fs";
const envRaw = fs.readFileSync("c:/inventory_system/inventory-app/.env.local","utf8");
const KEY = new TextEncoder().encode(envRaw.match(/^JWT_SECRET=(.+)$/m)[1].trim());
const token = await new SignJWT({name:"Alice Morgan",email:"admin@inventory.com",role:"admin"})
  .setProtectedHeader({alg:"HS256"}).setSubject("b7e2f4a1-8c3d-4e9b-a1f2-100000000001")
  .setIssuedAt().setExpirationTime("1d").sign(KEY);

// Raw FormData with unprefixed field names (correct for direct action POST)
const fd = new FormData();
fd.append("name", "Test Direct Item");
fd.append("category", "Electronics");
fd.append("quantity", "1");
fd.append("price", "1.00");
fd.append("description", "test");

const r = await fetch(BASE + "/inventory", {
  method: "POST",
  headers: {
    "Accept": "text/x-component",
    "Next-Action": "60aa8049189a26b4190455781c40e7e87623af972e",
    "Cookie": "inventory_session=" + token,
  },
  body: fd,
  redirect: "manual",
});
console.log("POST /inventory status:", r.status);
console.log("headers:", Object.fromEntries(r.headers.entries()));
const t = await r.text();
console.log("body:", t.slice(0, 500));

import path from "node:path";
await new Promise(r => setTimeout(r, 300));
const items = JSON.parse(fs.readFileSync("c:/inventory_system/inventory-app/data/inventory.json","utf8"));
const found = items.find(i => i.name === "Test Direct Item");
console.log("Item created?", Boolean(found));
