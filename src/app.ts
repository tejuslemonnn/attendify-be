import path from "node:path";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error-handler";
import { notFoundHandler } from "./middlewares/not-found";
import { apiRoutes } from "./routes";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/public", express.static(path.join(process.cwd(), "public")));

app.get("/qr-display", (_req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "qr-display.html"));
});

app.get("/", (_req, res) => {
  res.json({
    service: "Attendify Backend API",
    status: "ok",
    timeZone: env.attendanceTimeZone,
    endpoints: {
      health: "/health",
      employees: "/api/employees",
      qrCodes: "/api/qr-codes",
      qrDisplay: "/qr-display",
      currentDisplayQr: "/api/qr-codes/display/current",
      scanQr: "/api/attendance/scan",
      dailyHistory: "/api/attendance/daily?date=YYYY-MM-DD",
      monthlyHistory: "/api/attendance/monthly?employeeId=EMPLOYEE_ID&month=YYYY-MM"
    }
  });
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
