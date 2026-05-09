import { Router } from "express";
import {
  createEmployee,
  listEmployees
} from "../controllers/employee.controller";

export const employeeRoutes = Router();

employeeRoutes.get("/", listEmployees);
employeeRoutes.post("/", createEmployee);
