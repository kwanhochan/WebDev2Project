/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This script checks that the app handles many shoppers at the same time.
 * Its inputs are the site address (default http://localhost:3000) and the number of
 * simulated users (default 20), for example: node scripts/load-test.mjs http://localhost:3000 20
 * Every simulated user starts at once (Promise.all) and does what a shopper does: load the catalogue,
 * open two products, and check their cart, which should answer 401 because they are not signed in.
 * The output is a short report: how many requests succeeded and the average and slowest response times.
 */

const baseUrl = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const userCount = Number(process.argv[3] ?? 20);

// Time one request and record whether it gave the expected status
async function timedRequest(path, expectedStatus = 200) {
  const started = performance.now();
  try {
    const response = await fetch(baseUrl + path, { cache: "no-store" });
    const body = await response.json().catch(() => null);
    return { path, ok: response.status === expectedStatus, status: response.status, ms: performance.now() - started, body };
  } catch (error) {
    return { path, ok: false, status: "network error: " + error.message, ms: performance.now() - started, body: null };
  }
}

// One simulated shopper
async function shopper() {
  const results = [];
  const catalogue = await timedRequest("/api/products");
  results.push(catalogue);

  // Open two products from the catalogue at the same time
  const products = Array.isArray(catalogue.body) ? catalogue.body : [];
  const picks = [products[0], products[products.length - 1]].filter(Boolean);
  results.push(...(await Promise.all(picks.map((product) => timedRequest("/api/products/" + product.id)))));

  // Not signed in, so the cart must refuse with 401
  results.push(await timedRequest("/api/cart", 401));
  return results;
}

// ---------- Run every shopper at once ----------
console.log("Sending " + userCount + " simulated users to " + baseUrl + " at the same time…");
const started = performance.now();
const allResults = (await Promise.all(Array.from({ length: userCount }, shopper))).flat();
const totalMs = performance.now() - started;

// ---------- Report ----------
const passed = allResults.filter((result) => result.ok);
const times = allResults.map((result) => result.ms);
const average = times.reduce((sum, ms) => sum + ms, 0) / times.length;

console.log("Requests: " + allResults.length + ", succeeded: " + passed.length + ", failed: " + (allResults.length - passed.length));
console.log("Average response: " + average.toFixed(0) + " ms, slowest: " + Math.max(...times).toFixed(0) + " ms");
console.log("All users finished in " + totalMs.toFixed(0) + " ms");

const failures = allResults.filter((result) => !result.ok);
if (failures.length) {
  console.log("First failures:");
  failures.slice(0, 5).forEach((result) => console.log("  " + result.path + " → " + result.status));
  process.exitCode = 1;
}
