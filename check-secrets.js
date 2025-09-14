import fs from "fs";
import path from "path";

const ROOT = ".next";

// patterns to detect sensitive keys
const SECRET_PATTERNS = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "UPSTASH_REDIS_REST_TOKEN",
  "eyJhbGciOi", // JWT prefix (Supabase/Upstash tokens)
];

// function to scan files
function scanDir(dir, results = []) {
  if (!fs.existsSync(dir)) return results;

  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDir(fullPath, results);
    } else {
      const content = fs.readFileSync(fullPath, "utf8");
      SECRET_PATTERNS.forEach((pattern) => {
        if (content.includes(pattern)) {
          results.push(fullPath);
        }
      });
    }
  }
  return results;
}

console.log("🔍 Scanning .next for leaked secrets...");
const results = scanDir(ROOT);

if (results.length === 0) {
  console.log("\n🎉 No secrets found anywhere!");
  process.exit(0);
}

const serverLeaks = results.filter((f) => f.includes(".next/server"));
const clientLeaks = results.filter((f) => f.includes(".next/static"));

if (serverLeaks.length) {
  console.log("\n✅ Secrets found in SERVER files (safe):");
  serverLeaks.forEach((f) => console.log("   ", f));
}

if (clientLeaks.length) {
  console.log("\n❌ Secrets found in CLIENT bundles (dangerous!):");
  clientLeaks.forEach((f) => console.log("   ", f));
}

console.log("\n🔎 Scan finished.");
