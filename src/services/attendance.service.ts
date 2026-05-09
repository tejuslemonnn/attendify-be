import type { Employee } from "@prisma/client";
import { env } from "../config/env";
import { AppError } from "../errors/app-error";
import { prisma } from "../lib/prisma";
import {
  toAttendanceTableRow,
  toEmployeeResponse
} from "../presenters/attendance.presenter";
import {
  getDateKey,
  getMonthKey,
  minutesBetween
} from "../utils/date";
import { normalizeQrCode } from "../utils/qr";
import type {
  DailyAttendanceQuery,
  MonthlyAttendanceQuery,
  ScanAttendanceInput
} from "../validations/schemas";

type EmployeeLookup = Pick<ScanAttendanceInput, "employeeId" | "employeeCode">;

async function findEmployeeOrThrow(input: EmployeeLookup): Promise<Employee> {
  const employee = input.employeeId
    ? await prisma.employee.findUnique({ where: { id: input.employeeId } })
    : await prisma.employee.findUnique({
        where: { employeeCode: input.employeeCode }
      });

  if (!employee) {
    throw new AppError("Employee not found", 404);
  }

  return employee;
}

function parseScanTime(scannedAt?: string): Date {
  const scanTime = scannedAt ? new Date(scannedAt) : new Date();

  if (Number.isNaN(scanTime.getTime())) {
    throw new AppError("scannedAt must be a valid ISO datetime", 400);
  }

  return scanTime;
}

export async function getMonthlyAttendance(input: MonthlyAttendanceQuery) {
  const employee = await findEmployeeOrThrow(input);
  const month = input.month ?? getMonthKey(new Date(), env.attendanceTimeZone);

  const attendances = await prisma.attendance.findMany({
    where: {
      employeeId: employee.id,
      date: {
        startsWith: month
      }
    },
    include: {
      employee: true
    },
    orderBy: {
      date: "asc"
    }
  });

  return {
    employee: toEmployeeResponse(employee),
    month,
    columns: ["tanggal", "jamAbsensiIn", "jamAbsensiOut", "totalJamKerja"],
    items: attendances.map(toAttendanceTableRow)
  };
}

export async function getDailyAttendance(query: DailyAttendanceQuery) {
  const date = query.date ?? getDateKey(new Date(), env.attendanceTimeZone);

  const employeeRecords = await prisma.employee.findMany({
    where: query.employeeId ? { id: query.employeeId } : undefined,
    include: {
      attendances: {
        where: { date },
        take: 1
      }
    },
    orderBy: {
      employeeCode: "asc"
    }
  });

  if (query.employeeId && employeeRecords.length === 0) {
    throw new AppError("Employee not found", 404);
  }

  const items = employeeRecords.map((record) => {
    const { attendances, ...employee } = record;
    const attendance = attendances[0];

    if (!attendance) {
      return {
        employee: toEmployeeResponse(employee),
        tanggal: date,
        jamAbsensiIn: null,
        jamAbsensiOut: null,
        totalJamKerja: null,
        statusAbsensi: "BELUM_ABSEN"
      };
    }

    return {
      ...toAttendanceTableRow({
        ...attendance,
        employee
      }),
      statusAbsensi: attendance.checkOutAt ? "SELESAI" : "SEDANG_BEKERJA"
    };
  });

  return {
    date,
    totalEmployees: employeeRecords.length,
    totalPresent: items.filter((item) => item.jamAbsensiIn !== null).length,
    totalCompleted: items.filter((item) => item.jamAbsensiOut !== null).length,
    items
  };
}

export async function scanAttendance(input: ScanAttendanceInput) {
  const employee = await findEmployeeOrThrow(input);
  const scanTime = parseScanTime(input.scannedAt);
  const validationTime = new Date();
  const qrCodeValue = normalizeQrCode(input.qrCode);

  const qrCode = await prisma.qrCode.findUnique({
    where: { code: qrCodeValue }
  });

  if (!qrCode) {
    throw new AppError("Invalid QR code", 400);
  }

  if (!qrCode.isActive) {
    throw new AppError("QR code is inactive", 400);
  }

  if (qrCode.expiresAt && qrCode.expiresAt.getTime() <= validationTime.getTime()) {
    throw new AppError("QR code has expired", 400);
  }

  const date = getDateKey(scanTime, env.attendanceTimeZone);
  const month = getMonthKey(scanTime, env.attendanceTimeZone);
  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId: employee.id,
        date
      }
    }
  });

  let action: "CHECK_IN" | "CHECK_OUT";
  let attendance;

  if (!existingAttendance || !existingAttendance.checkInAt) {
    action = "CHECK_IN";
    attendance = existingAttendance
      ? await prisma.attendance.update({
          where: { id: existingAttendance.id },
          data: {
            checkInAt: scanTime,
            qrCodeInId: qrCode.id
          },
          include: { employee: true }
        })
      : await prisma.attendance.create({
          data: {
            employeeId: employee.id,
            date,
            checkInAt: scanTime,
            qrCodeInId: qrCode.id
          },
          include: { employee: true }
        });
  } else if (!existingAttendance.checkOutAt) {
    if (scanTime.getTime() < existingAttendance.checkInAt.getTime()) {
      throw new AppError("Check out time cannot be earlier than check in time", 400);
    }

    action = "CHECK_OUT";
    attendance = await prisma.attendance.update({
      where: { id: existingAttendance.id },
      data: {
        checkOutAt: scanTime,
        qrCodeOutId: qrCode.id,
        totalWorkMinutes: minutesBetween(existingAttendance.checkInAt, scanTime)
      },
      include: { employee: true }
    });
  } else {
    throw new AppError("Attendance for this date is already completed", 409, {
      attendance: toAttendanceTableRow({
        ...existingAttendance,
        employee
      })
    });
  }

  const monthlyHistory = await getMonthlyAttendance({
    employeeId: employee.id,
    month
  });

  return {
    action,
    message:
      action === "CHECK_IN"
        ? "Check in recorded successfully"
        : "Check out recorded successfully",
    attendance: toAttendanceTableRow(attendance),
    monthlyHistory
  };
}
