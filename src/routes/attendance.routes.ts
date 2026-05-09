import { Router } from "express";
import {
  getDailyAttendance,
  getMonthlyAttendance,
  scanAttendance
} from "../controllers/attendance.controller";

export const attendanceRoutes = Router();

attendanceRoutes.post("/scan", scanAttendance);
attendanceRoutes.get("/daily", getDailyAttendance);
attendanceRoutes.get("/monthly", getMonthlyAttendance);
