#!/usr/bin/env node
/**
 * Grant (or activate) an Info Hub role for an existing account.
 *
 * Use this to bootstrap the first super administrator, then manage roles from
 * /admin. The account must already exist in Supabase Auth.
 *
 * Usage:
 *   node scripts/grant-role.mjs admin@example.com super_admin
 *   SUPABASE_SERVICE_ROLE_KEY=... node scripts/grant-role.mjs ...
 *
 * Local runs read the service-role key from `npx supabase status` when it is
 * not set in the environment.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const ROLES = new Set([
  "student",
  "parent",
  "tutor",
  "champion",
  "host_individual",
  "host_institution",
  "coordinator",
  "donor",
  "admin_content",
  "admin_programme",
  "admin_tutor_verification",
  "admin_finance",
  "super_admin",
]);

function loadEnvLocal() {
  if (!existsSync(".env.local")) return;
  for (const raw of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const [emailArg, roleArg] = process.argv.slice(2);
if (!emailArg || !roleArg) {
  console.error("Usage: node scripts/grant-role.mjs <email> <role>");
  console.error(`Roles: ${Array.from(ROLES).join(", ")}`);
  process.exit(1);
}
const email = emailArg.trim().toLowerCase();
const role = roleArg.trim();
if (!ROLES.has(role)) {
  console.error(`Unknown role: ${role}`);
  console.error(`Roles: ${Array.from(ROLES).join(", ")}`);
  process.exit(1);
}

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const isLocal = /(^|\/\/)(127\.0\.0\.1|localhost)(:|\/|$)/.test(SUPABASE_URL);

function resolveServiceKey() {
  let key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    "";
  if (key) return key;
  if (!isLocal) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for a remote Supabase project."
    );
  }
  const raw = execFileSync("npx", ["supabase", "status"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  return JSON.parse(raw).SERVICE_ROLE_KEY;
}

const SERVICE_KEY = resolveServiceKey();
const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};

async function api(path, init = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers ?? {}) },
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!response.ok) {
    throw new Error(
      `${init.method ?? "GET"} ${path} -> ${response.status}: ${JSON.stringify(body)}`
    );
  }
  return body;
}

async function findUserByEmail(target) {
  let page = 1;
  for (;;) {
    const data = await api(
      `/auth/v1/admin/users?page=${page}&per_page=1000`
    );
    const users = data?.users ?? [];
    const found = users.find(
      (user) => (user.email ?? "").toLowerCase() === target
    );
    if (found) return found;
    if (users.length < 1000) return null;
    page += 1;
  }
}

async function main() {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error(
      `No auth user found for ${email}. Ask them to register first, then rerun.`
    );
  }

  const fullName =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Info Hub member";

  await api(`/rest/v1/profiles?on_conflict=id`, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([
      { id: user.id, full_name: fullName, email: user.email },
    ]),
  });

  await api(`/rest/v1/user_roles?on_conflict=user_id,role`, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([
      { user_id: user.id, role, status: "active" },
    ]),
  });

  console.log(`Granted ${role} to ${email} (${user.id}).`);
  console.log("Open /admin to manage the console.");
}

main().catch((error) => {
  console.error("grant-role failed:", error.message);
  process.exitCode = 1;
});
