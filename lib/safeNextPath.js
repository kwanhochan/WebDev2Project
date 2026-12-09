/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file decides where to send a user after they sign in.
 * Its input is the ?next= value from the address, such as "/cart" or "/admin".
 * It only accepts paths on this website: they must start with a single "/" and not "//",
 * which stops a crafted link from sending someone to another site after signing in.
 * The output is the safe path, or "/products" when the value is missing or not allowed.
 */

export function safeNextPath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/products";
  }
  return value;
}
