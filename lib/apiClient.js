/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file is the one helper the browser uses to call the app's own REST API routes.
 * Its inputs are a path such as "/api/cart", an HTTP method (GET, POST, PUT, PATCH or DELETE)
 * and an optional body, which it sends as JSON.
 * It waits for the answer with async/await, reads the JSON, and if the status is not OK it throws
 * an Error carrying the server's message, so pages can simply show error.message.
 * The output is a Promise that resolves to the response's JSON data.
 */

export async function apiRequest(path, method = "GET", body) {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  // Some answers might not be JSON (for example a crash page), so read carefully
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error ?? "The request failed (" + response.status + ").");
  }
  return data;
}
