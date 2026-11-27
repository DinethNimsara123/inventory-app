// Script to get dev server action IDs by inspecting the page source
const BASE = "http://localhost:3001";
const res = await fetch(BASE + "/inventory/xyz");
const html = await res.text();
// Extract all Next-Action IDs from the HTML script content
const matches = [...html.matchAll(/"([0-9a-f]{40,42})"/g)].map(m => m[1]);
const unique = [...new Set(matches)];
console.log("Potential action IDs found:", unique.length);
unique.forEach(id => console.log(" -", id));

// Also try fetching the app JS bundle to find actions
const res2 = await fetch(BASE + "/inventory");
const html2 = await res2.text();
const scriptUrls = [...html2.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map(m => m[1]);
console.log("\nScript URLs:", scriptUrls.slice(0,5));
