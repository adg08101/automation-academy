import { Router } from "express";
import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  listCustomers,
  listProducts,
  login,
  profile,
  updateCustomer,
} from "../services/playground.service.js";
import { HttpError } from "../utils/http-error.js";

const router = Router();

router.get("/customers", async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Math.min(50, Number(req.query.pageSize || 10));
    const result = await listCustomers({
      status: req.query.status,
      q: req.query.q,
      page,
      pageSize,
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/customers/:id", async (req, res, next) => {
  try {
    const customer = await getCustomerById(req.params.id);
    if (!customer) throw new HttpError(404, "Customer not found");
    res.json(customer);
  } catch (error) {
    next(error);
  }
});

router.post("/customers", async (req, res, next) => {
  try {
    const customer = await createCustomer(req.body);
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
});

router.put("/customers/:id", async (req, res, next) => {
  try {
    const customer = await updateCustomer(req.params.id, req.body);
    if (!customer) throw new HttpError(404, "Customer not found");
    res.json(customer);
  } catch (error) {
    next(error);
  }
});

router.delete("/customers/:id", async (req, res, next) => {
  try {
    const deleted = await deleteCustomer(req.params.id);
    if (!deleted) throw new HttpError(404, "Customer not found");
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.get("/products", async (req, res, next) => {
  try {
    const products = await listProducts();
    res.json({ items: products });
  } catch (error) {
    next(error);
  }
});

router.post("/auth/login", async (req, res, next) => {
  try {
    const data = await login(req.body);
    res.cookie("edu_session", data.token, { httpOnly: true, sameSite: "lax" });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get("/profile", async (req, res, next) => {
  try {
    const data = await profile(req.headers.authorization || "");
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.get("/delay", async (req, res) => {
  const delayMs = Math.max(50, Math.min(2000, Number(req.query.ms || 300)));
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  res.json({ delayed: true, delayMs });
});

router.get("/errors/:status", async (req, res, next) => {
  try {
    const status = Number(req.params.status);
    if (status < 400 || status > 599) {
      throw new HttpError(400, "Status must be between 400 and 599");
    }
    res.status(status).json({
      error: {
        code: "PLAYGROUND_ERROR",
        message: `Simulated error with status ${status}`,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/pagination", async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Math.min(50, Number(req.query.pageSize || 5));
    const result = await listCustomers({ page, pageSize });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
