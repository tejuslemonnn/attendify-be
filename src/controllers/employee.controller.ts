import { asyncHandler } from "../utils/async-handler";
import {
  createEmployeeSchema
} from "../validations/schemas";
import * as employeeService from "../services/employee.service";
import { toEmployeeResponse } from "../presenters/attendance.presenter";

export const listEmployees = asyncHandler(async (_req, res) => {
  const employees = await employeeService.listEmployees();

  res.json({
    status: "success",
    data: employees.map(toEmployeeResponse)
  });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const payload = createEmployeeSchema.parse(req.body);
  const employee = await employeeService.createEmployee(payload);

  res.status(201).json({
    status: "success",
    data: toEmployeeResponse(employee)
  });
});
