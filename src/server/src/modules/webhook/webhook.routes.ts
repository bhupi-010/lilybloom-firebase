import express from "express";
import bodyParser from "body-parser";
import { makeWebhookController } from "./webhook.factory";
import protect from "@/shared/middlewares/protect";

const router = express.Router();
const webhookController = makeWebhookController();

router.post(
  "/",
  bodyParser.raw({ type: "application/json" }),
  webhookController.handleWebhook
);

router.get("/esewa", protect, webhookController.handleEsewaSuccess);
router.get("/khalti", protect, webhookController.handleKhaltiSuccess);

export default router;
