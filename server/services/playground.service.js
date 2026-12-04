import { readFile } from "node:fs/promises";
import { resolveFromRoot, serverConfig } from "../config/server.config.js";
import { HttpError } from "../utils/http-error.js";

const seedPath = resolveFromRoot("server", "data", "playground.seed.json");
let db = null;

async function loadSeed() {
  if (db) return db;
  const raw = await readFile(seedPath, "utf8");
  const parsed = JSON.parse(raw);
  db = {
    customers: [...parsed.customers],
    products: [...parsed.products],
  };
  return db;
}

function ensureMutable() {
  if (
    serverConfig.nodeEnv === "production" &&
    serverConfig.disableMutationsInProduction
  ) {
    throw new HttpError(
      403,
      "Mutable playground endpoints are disabled in production",
    );
  }
}

export async function listCustomers({ status, q, page = 1, pageSize = 10 }) {
  const state = await loadSeed();
  let customers = [...state.customers];

  if (status) {
    customers = customers.filter((customer) => customer.status === status);
  }

  if (q) {
    const query = q.toLowerCase();
    customers = customers.filter((customer) =>
      [customer.name, customer.email, customer.country].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }

  const start = (page - 1) * pageSize;
  const items = customers.slice(start, start + pageSize);

  return {
    items,
    pagination: {
      page,
      pageSize,
      totalItems: customers.length,
      totalPages: Math.max(1, Math.ceil(customers.length / pageSize)),
    },
  };
}

export async function getCustomerById(id) {
  const state = await loadSeed();
  return state.customers.find((customer) => customer.id === id) || null;
}

export async function createCustomer(payload) {
  ensureMutable();
  const state = await loadSeed();
  if (!payload?.name || !payload?.email) {
    throw new HttpError(400, "name and email are required");
  }
  const created = {
    id: `c-${Math.floor(1000 + Math.random() * 9000)}`,
    name: payload.name,
    email: payload.email,
    status: payload.status || "active",
    country: payload.country || "US",
  };
  state.customers.push(created);
  return created;
}

export async function updateCustomer(id, payload) {
  ensureMutable();
  const state = await loadSeed();
  const index = state.customers.findIndex((customer) => customer.id === id);
  if (index < 0) return null;

  state.customers[index] = {
    ...state.customers[index],
    ...payload,
    id,
  };

  return state.customers[index];
}

export async function deleteCustomer(id) {
  ensureMutable();
  const state = await loadSeed();
  const index = state.customers.findIndex((customer) => customer.id === id);
  if (index < 0) return false;
  state.customers.splice(index, 1);
  return true;
}

export async function listProducts() {
  const state = await loadSeed();
  return state.products;
}

export async function login(payload) {
  const role = payload?.username === "admin" ? "admin" : "user";
  return {
    token: "edu-simulated-token",
    role,
    user: {
      id: "u-1",
      username: payload?.username || "student",
    },
  };
}

export async function profile(authHeader) {
  if (!authHeader?.startsWith("Bearer ")) {
    throw new HttpError(401, "Missing Bearer token");
  }
  return {
    id: "u-1",
    username: "student",
    role: "user",
  };
}
