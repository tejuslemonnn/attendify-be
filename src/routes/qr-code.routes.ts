import { Router } from "express";
import {
  createQrCode,
  getCurrentDisplayQrCode,
  listQrCodes,
  updateQrCodeStatus
} from "../controllers/qr-code.controller";

export const qrCodeRoutes = Router();

qrCodeRoutes.get("/", listQrCodes);
qrCodeRoutes.get("/display/current", getCurrentDisplayQrCode);
qrCodeRoutes.post("/", createQrCode);
qrCodeRoutes.patch("/:id/status", updateQrCodeStatus);
