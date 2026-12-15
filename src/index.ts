export class TrustCheckError extends Error {
  constructor(message: string, readonly status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "TrustCheckError";
  }
}

type JsonObject = Record<string, unknown>;

function malformed(): never {
  throw new TrustCheckError("Unexpected TrustCheck response");
}

function object(data: unknown): JsonObject {
  if (!data || typeof data !== "object" || Array.isArray(data)) malformed();
  return data as JsonObject;
}

function string(value: unknown): string {
  return typeof value === "string" ? value : malformed();
}

function count(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value : malformed();
}

function items(data: JsonObject): JsonObject[] {
  return Array.isArray(data.items) ? data.items.map(object) : malformed();
}

export interface ClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

export class TrustCheck {
  private readonly base: URL;
  private readonly timeout: number;
  private readonly request: typeof fetch;

  constructor(options: ClientOptions = {}) {
    this.base = new URL(options.baseUrl ?? "https://trustchecked.org");
    this.timeout = options.timeoutMs ?? 10000;
    this.request = options.fetch ?? globalThis.fetch.bind(globalThis);
    if (!["https:", "http:"].includes(this.base.protocol) || this.base.username || this.base.password ||
        this.base.pathname !== "/" || this.base.search || this.base.hash)
      throw new TypeError("Expected an HTTP(S) origin without credentials");
    if (!Number.isInteger(this.timeout) || this.timeout < 1 || this.timeout > 2147483647)
      throw new RangeError("Invalid timeoutMs");
  }

  private async get(path: string, params?: Record<string, string>): Promise<JsonObject> {
    const url = new URL("/api/" + path, this.base);
    url.search = new URLSearchParams(params).toString();
    try {
      const response = await this.request(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "TrustCheck-JS/0.1 (+https://github.com/trustcheckdev/trustcheck-js)"
        },
        credentials: "omit",
        signal: AbortSignal.timeout(this.timeout)
      });
      if (!response.ok) throw new TrustCheckError("TrustCheck HTTP " + response.status, response.status);
      const data = object(await response.json());
      if (data.ok === false) malformed();
      return data;
    } catch (error) {
      if (error instanceof TrustCheckError) throw error;
      throw new TrustCheckError("TrustCheck request or JSON decoding failed", undefined, { cause: error });
    }
  }

  async health() {
    const data = await this.get("health");
    if (typeof data.ok !== "boolean") malformed();
    return { ok: data.ok, service: string(data.service), version: string(data.version),
      uptimeSeconds: count(data.uptimeSeconds) };
  }

  async stats() {
    const data = await this.get("stats");
    return { totalBreaches: count(data.totalBreaches), totalRecordsRaw: count(data.totalRecordsRaw),
      newThisWeekBreaches: count(data.newThisWeekBreaches), newThisWeekRecords: count(data.newThisWeekRecords) };
  }

  async announcements() {
    return items(await this.get("announcements")).map(row => ({
      id: string(row.id), title: string(row.title), tag: string(row.tag),
      message: string(row.message), createdAt: string(row.createdAt)
    }));
  }

  async breaches(query = "", limit = 40) {
    if (!Number.isInteger(limit) || limit < 10 || limit > 120)
      throw new RangeError("limit must be an integer from 10 to 120");
    const data = await this.get("breaches", { q: query, limit: String(limit) });
    return { totalCatalog: count(data.totalCatalog), items: items(data).map(row => {
      if (!Array.isArray(row.fields) || typeof row.verified !== "boolean") malformed();
      return { name: string(row.name), domain: string(row.domain), date: string(row.date),
        addedDate: string(row.addedDate), fields: row.fields.map(string),
        pwnCount: count(row.pwnCount), verified: row.verified, description: string(row.description) };
    }) };
  }
}

export type Health = Awaited<ReturnType<TrustCheck["health"]>>;
export type Stats = Awaited<ReturnType<TrustCheck["stats"]>>;
export type Announcement = Awaited<ReturnType<TrustCheck["announcements"]>>[number];
export type Breach = Awaited<ReturnType<TrustCheck["breaches"]>>["items"][number];
