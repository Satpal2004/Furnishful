import express from "express";

import {
  createOrder,
  getMyOrders,
  getMyOrderById,
  getAllOrders,
  deleteOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.use(protect);

// Customer
router.post("/", createOrder);

router.get("/my", getMyOrders);

router.get("/my/:id", getMyOrderById);

router.delete("/:id", adminOnly, deleteOrder);

// Admin
router.get(
  "/",
  adminOnly,
  getAllOrders
);

router.patch(
  "/:id/status",
  adminOnly,
  updateOrderStatus
);

export default router;