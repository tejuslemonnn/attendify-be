import { z } from "zod";
import { isDateKey, isMonthKey } from "../utils/date";

export const createEmployeeSchema = z.object({
  employeeCode: z.string().trim().min(1).max(30),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().optional().nullable(),
  position: z.string().trim().max(100).optional().nullable()
});

export const createQrCodeSchema = z.object({
  code: z.string().trim().min(3).max(255),
  title: z.string().trim().min(1).max(100),
  location: z.string().trim().max(100).optional().nullable(),
  isActive: z.boolean().optional(),
  expiresAt: z.string().datetime().optional().nullable()
});

export const updateQrStatusSchema = z.object({
  isActive: z.boolean()
});

export const scanAttendanceSchema = z
  .object({
    employeeId: z.string().trim().min(1).optional(),
    employeeCode: z.string().trim().min(1).optional(),
    qrCode: z.string().trim().min(1),
    scannedAt: z.string().datetime().optional()
  })
  .refine((value) => value.employeeId || value.employeeCode, {
    message: "employeeId or employeeCode is required",
    path: ["employeeId"]
  });

export const dailyAttendanceQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .refine((value) => isDateKey(value), "date must use YYYY-MM-DD format")
    .optional(),
  employeeId: z.string().trim().min(1).optional()
});

export const monthlyAttendanceQuerySchema = z
  .object({
    employeeId: z.string().trim().min(1).optional(),
    employeeCode: z.string().trim().min(1).optional(),
    month: z
      .string()
      .trim()
      .refine((value) => isMonthKey(value), "month must use YYYY-MM format")
      .optional()
  })
  .refine((value) => value.employeeId || value.employeeCode, {
    message: "employeeId or employeeCode is required",
    path: ["employeeId"]
  });

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type CreateQrCodeInput = z.infer<typeof createQrCodeSchema>;
export type ScanAttendanceInput = z.infer<typeof scanAttendanceSchema>;
export type DailyAttendanceQuery = z.infer<typeof dailyAttendanceQuerySchema>;
export type MonthlyAttendanceQuery = z.infer<typeof monthlyAttendanceQuerySchema>;
