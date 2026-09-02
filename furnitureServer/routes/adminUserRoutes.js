import express from "express";

import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/adminUserController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();


// ==========================================
// GET ALL USERS
// GET /api/admin/users
// ==========================================

router.get(
  "/users",
  protect,
  adminOnly,
  getUsers
);


// ==========================================
// GET SINGLE USER
// GET /api/admin/users/:id
// ==========================================

router.get(
  "/users/:id",
  protect,
  adminOnly,
  getUserById
);


// ==========================================
// UPDATE USER
// PUT /api/admin/users/:id
// ==========================================

router.put(
  "/users/:id",
  protect,
  adminOnly,
  updateUser
);


// ==========================================
// DELETE USER
// DELETE /api/admin/users/:id
// ==========================================

router.delete(
  "/users/:id",
  protect,
  adminOnly,
  deleteUser
);

export default router;