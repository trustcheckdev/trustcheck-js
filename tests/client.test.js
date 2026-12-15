import test from "node:test";
import assert from "node:assert/strict";
import { TrustCheck, TrustCheckError } from "../dist/index.js";

test("health returns only public summary fields", async () => {
  const data = { ok: true, service: "TrustCheck", version: "1", uptimeSeconds: 10 };
  const api = new TrustCheck({ fetch: async url => {
    assert.equal(url.href, "https://trustchecked.org/api/health");
    return Response.json({ ...data, extra: "ignored" });
  } });
  assert.deepEqual(await api.health(), data);
});

test("catalog escapes query text and validates limits", async () => {
  const api = new TrustCheck({ fetch: async url => {
    assert.equal(url.searchParams.get("q"), "A&B + C");
    assert.equal(url.searchParams.get("limit"), "10");
    return Response.json({ totalCatalog: 110, items: [] });
  } });
  assert.equal((await api.breaches("A&B + C", 10)).totalCatalog, 110);
  await assert.rejects(api.breaches("", 121), RangeError);
});

test("HTTP and invalid response errors are explicit", async () => {
  const api = new TrustCheck({ fetch: async () => new Response("", { status: 429 }) });
  await assert.rejects(api.stats(), { status: 429 });
  const broken = new TrustCheck({ fetch: async () => Response.json({ items: [{}] }) });
  await assert.rejects(broken.announcements(), TrustCheckError);
});
