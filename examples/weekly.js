import { TrustCheck } from "trustcheck-js";

const api = new TrustCheck();
const stats = await api.stats();
console.log("New breaches this week:", stats.newThisWeekBreaches);
const catalog = await api.breaches("Email addresses", 10);
for (const item of catalog.items) console.log(item.addedDate, item.name);
