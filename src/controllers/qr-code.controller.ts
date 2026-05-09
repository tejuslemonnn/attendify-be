import { asyncHandler } from "../utils/async-handler";
import {
  createQrCodeSchema,
  updateQrStatusSchema
} from "../validations/schemas";
import * as qrCodeService from "../services/qr-code.service";

export const listQrCodes = asyncHandler(async (_req, res) => {
  const qrCodes = await qrCodeService.listQrCodes();

  res.json({
    status: "success",
    data: qrCodes
  });
});

export const createQrCode = asyncHandler(async (req, res) => {
  const payload = createQrCodeSchema.parse(req.body);
  const qrCode = await qrCodeService.createQrCode(payload);

  res.status(201).json({
    status: "success",
    data: qrCode
  });
});

export const updateQrCodeStatus = asyncHandler(async (req, res) => {
  const payload = updateQrStatusSchema.parse(req.body);
  const qrCode = await qrCodeService.updateQrCodeStatus(
    req.params.id,
    payload.isActive
  );

  res.json({
    status: "success",
    data: qrCode
  });
});

export const getCurrentDisplayQrCode = asyncHandler(async (req, res) => {
  const forceRefresh =
    req.query.forceRefresh === "true" || req.query.forceRefresh === "1";
  const qrCode = await qrCodeService.getCurrentDisplayQrCode({ forceRefresh });

  res.json({
    status: "success",
    data: qrCode
  });
});
