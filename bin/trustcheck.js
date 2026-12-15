#!/usr/bin/env node
import { TrustCheck } from "../dist/index.js";

const [cmd, ...args] = process.argv.slice(2);
const usage = "trustcheck health | stats | announcements | breaches [query] [limit]";
const api = new TrustCheck();
try {
  if (!cmd || cmd === "--help") console.log(usage);
  else if (cmd === "breaches" && args.length <= 2) {
    const limit = args.length === 2 ? Number(args[1]) : 40;
    console.log(JSON.stringify(await api.breaches(args[0], limit), null, 2));
  } else if (["health", "stats", "announcements"].includes(cmd) && !args.length) {
    console.log(JSON.stringify(await api[cmd](), null, 2));
  } else throw new Error(usage);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
