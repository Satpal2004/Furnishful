import express from "express";

import {
  createContactEnquiry,
  getAllContactEnquiries,
  updateContactEnquiry,
} from "../controllers/contactController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| USER
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  protect,
  createContactEnquiry
);

/*
|--------------------------------------------------------------------------
| ADMIN
|--------------------------------------------------------------------------
*/

router.get(
  "/admin",
  protect,
  adminOnly,
  getAllContactEnquiries
);

router.patch(
  "/admin/:id",
  protect,
  adminOnly,
  updateContactEnquiry
);

export default router;