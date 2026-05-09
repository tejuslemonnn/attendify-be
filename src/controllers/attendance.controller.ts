import * as attendanceService from "../services/attendance.service";
import { asyncHandler } from "../utils/async-handler";
import {
  dailyAttendanceQuerySchema,
  monthlyAttendanceQuerySchema,
  scanAttendanceSchema
} from "../validations/schemas";

export const scanAttendance = asyncHandler(async (req, res) => {
  const payload = scanAttendanceSchema.parse(req.body);
  const result = await attendanceService.scanAttendance(payload);

  res.status(result.action === "CHECK_IN" ? 201 : 200).json({
    status: "success",
    data: result
  });
});

export const getDailyAttendance = asyncHandler(async (req, res) => {
  const query = dailyAttendanceQuerySchema.parse(req.query);
  const result = await attendanceService.getDailyAttendance(query);

  res.json({
    status: "success",
    data: result
  });
});

export const getMonthlyAttendance = asyncHandler(async (req, res) => {
  const query = monthlyAttendanceQuerySchema.parse(req.query);
  const result = await attendanceService.getMonthlyAttendance(query);

  res.json({
    status: "success",
    data: result
  });
});
