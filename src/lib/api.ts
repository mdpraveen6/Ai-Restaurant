// API-ready service layer. Today returns mock data; swap internals for the
// generated OpenAPI client (GET /api/v1/...) without changing components.
import * as mock from "@/mocks/data";

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));

export const api = {
  async kpis() { await delay(); return mock.kpis; },
  async revenue() { await delay(); return { series: mock.revenueSeries, channels: mock.channelSplit }; },
  async ops() { await delay(); return mock.opsSteps; },
  async alerts() { await delay(); return mock.alerts; },
  async approvals() { await delay(); return mock.approvals; },
  async activity() { await delay(); return mock.activity; },
  async inventory() { await delay(); return mock.inventory; },
  async employees() { await delay(); return mock.employees; },
  async bills() { await delay(); return mock.bills; },
  async suppliers() { await delay(); return mock.suppliers; },
  async audit() { await delay(); return mock.audit; },
};

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api/v1";
