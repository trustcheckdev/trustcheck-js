[![TrustCheck — Exposure intelligence](https://raw.githubusercontent.com/trustcheckdev/trustcheckdev/main/assets/hero.webp)](https://trustchecked.org/)

# TrustCheck for TypeScript & JavaScript

Build a weekly digest of newly reported data breaches, track service uptime or display TrustCheck announcements in your dashboard. This client and CLI read public metadata from [TrustCheck](https://trustchecked.org/). No account or API key is required.

[Quick start](#quick-start) · [Client](#client) · [CLI](#cli) · [Example](./examples/weekly.js) · [Support](https://trustchecked.org/contact)

## Quick start

With Node.js 22+ and npm installed, run these commands from a terminal.

```sh
git clone https://github.com/trustcheckdev/trustcheck-js.git
cd trustcheck-js
npm ci
node bin/trustcheck.js stats
```

## Client

Find the ten most recently added catalog entries that list email addresses among the affected data classes.

```js
import { TrustCheck } from "trustcheck-js";

const client = new TrustCheck();
const stats = await client.stats();
console.log(stats.newThisWeekBreaches, "new breaches this week");

const catalog = await client.breaches("Email addresses", 10);
for (const entry of catalog.items) {
  console.log(entry.addedDate, entry.name);
}
```

| Method | Result |
| --- | --- |
| `health()` | Service name, version, status and uptime in seconds |
| `stats()` | Catalog totals and counts added this week |
| `announcements()` | Public announcements with titles, dates, tags and messages |
| `breaches(query, limit)` | Catalog size and matching breach summaries (limit 10–120) |

The filter matches a catalog title, domain or data class. Use an empty string for all categories. The catalog size counts **all** entries before filtering. Each summary describes an incident. Individual account records are excluded.

The default timeout is ten seconds. Use ES modules. The build includes TypeScript declarations. Catch `TrustCheckError` for network, HTTP and decoding failures. Its `status` property holds the HTTP status when available. Set `timeoutMs` in the client options to adjust the timeout.

## CLI

Run from the repository root. Each command writes JSON to standard output. Errors go to standard error and return a nonzero exit code.

```sh
node bin/trustcheck.js health
node bin/trustcheck.js stats
node bin/trustcheck.js announcements
node bin/trustcheck.js breaches "Email addresses" 10
```

## Development

Run the tests offline with `npm test`. For a live example, run `node examples/weekly.js`.

---

**TrustCheck clients** · [Python](https://github.com/trustcheckdev/trustcheck-py) · [Go](https://github.com/trustcheckdev/trustcheck-go) · [TypeScript](https://github.com/trustcheckdev/trustcheck-js)
