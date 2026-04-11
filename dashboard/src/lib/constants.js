/**
 * Shared configuration constants for the Fortress Dashboard.
 * Environment resolution: NEXT_PUBLIC_API_URL → BACKEND_URL env var → auto-detect by NODE_ENV
 */

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.BACKEND_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://shivam039-dev-fortress-engine.hf.space"
    : "http://localhost:8000");
