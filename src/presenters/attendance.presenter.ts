import type { Attendance, Employee } from "@prisma/client";
import { env } from "../config/env";
import { formatTime, minutesToHourMinute } from "../utils/date";

export type AttendanceWithEmployee = Attendance & {
  employee?: Employee;
};

export function toEmployeeResponse(employee: Employee) {
  return {
    id: employee.id,
    employeeCode: employee.employeeCode,
    name: employee.name,
    email: employee.email,
    position: employee.position
  };
}

export function toAttendanceTableRow(attendance: AttendanceWithEmployee) {
  return {
    id: attendance.id,
    employee: attendance.employee ? toEmployeeResponse(attendance.employee) : undefined,
    tanggal: attendance.date,
    jamAbsensiIn: formatTime(attendance.checkInAt, env.attendanceTimeZone),
    jamAbsensiOut: formatTime(attendance.checkOutAt, env.attendanceTimeZone),
    totalJamKerja: minutesToHourMinute(attendance.totalWorkMinutes),
    checkInAt: attendance.checkInAt?.toISOString() ?? null,
    checkOutAt: attendance.checkOutAt?.toISOString() ?? null,
    totalWorkMinutes: attendance.totalWorkMinutes
  };
}
