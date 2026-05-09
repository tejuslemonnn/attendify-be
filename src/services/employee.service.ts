import { prisma } from "../lib/prisma";
import type { CreateEmployeeInput } from "../validations/schemas";

export async function listEmployees() {
  return prisma.employee.findMany({
    orderBy: {
      employeeCode: "asc"
    }
  });
}

export async function createEmployee(input: CreateEmployeeInput) {
  return prisma.employee.create({
    data: {
      employeeCode: input.employeeCode,
      name: input.name,
      email: input.email ?? null,
      position: input.position ?? null
    }
  });
}
