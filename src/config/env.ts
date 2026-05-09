import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3000),
  attendanceTimeZone: process.env.ATTENDANCE_TIME_ZONE ?? "Asia/Jakarta",
  qrCodeTtlSeconds: Number(process.env.QR_CODE_TTL_SECONDS ?? 60)
};
