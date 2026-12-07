const { Pool } = require("pg");
let pool;
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });
  return pool;
}
async function auth(event) {
  const h = event.headers.authorization || event.headers.Authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) throw Object.assign(new Error("Please sign in."), { statusCode: 401 });
  const site = process.env.URL;
  if (!site) throw Object.assign(new Error("Site URL is not configured."), { statusCode: 500 });
  const r = await fetch(`${site}/.netlify/identity/user`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw Object.assign(new Error("Your session expired. Please sign in again."), { statusCode: 401 });
  const u = await r.json();
  if (!u.email || !u.id) throw Object.assign(new Error("Invalid account."), { statusCode: 401 });
  return u;
}
function reply(statusCode, body) { return { statusCode, headers: { "Content-Type":"application/json", "Cache-Control":"no-store" }, body: JSON.stringify(body) }; }
function handler(fn) { return async (event) => { if (event.httpMethod === "OPTIONS") return reply(204, {}); try { const user = await auth(event); const result = await fn(event, user, db()); return reply(200, result); } catch (e) { console.error(e); return reply(e.statusCode || 500, { error: e.message || "Server error" }); } }; }
function body(event) { try { return JSON.parse(event.body || "{}"); } catch { throw Object.assign(new Error("Invalid request body."), { statusCode:400 }); } }
module.exports = { db, auth, reply, handler, body };