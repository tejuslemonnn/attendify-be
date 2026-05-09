import { Router } from "express";
import { attendanceRoutes } from "./attendance.routes";
import { employeeRoutes } from "./employee.routes";
import { qrCodeRoutes } from "./qr-code.routes";

export const apiRoutes = Router();

apiRoutes.use("/employees", employeeRoutes);
apiRoutes.use("/qr-codes", qrCodeRoutes);
apiRoutes.use("/attendance", attendanceRoutes);
