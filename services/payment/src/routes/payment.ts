import express from "express";
import { checkout, getPlan, verifyPayment } from "../controllers/payment.js";
import { isJobSeeker } from "../middlewares/auth.js";

const router = express.Router();

router.get("/plan", getPlan);
router.post("/checkout", isJobSeeker, checkout);
router.post("/verify", isJobSeeker, verifyPayment);

export default router;
