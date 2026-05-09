import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.employee.upsert({
    where: { employeeCode: "EMP-001" },
    update: {},
    create: {
      employeeCode: "EMP-001",
      name: "Budi Santoso",
      email: "budi@attendify.test",
      position: "Mobile Developer"
    }
  });

  await prisma.employee.upsert({
    where: { employeeCode: "EMP-002" },
    update: {},
    create: {
      employeeCode: "EMP-002",
      name: "Siti Aminah",
      email: "siti@attendify.test",
      position: "Product Designer"
    }
  });

  await prisma.qrCode.upsert({
    where: { code: "ATTENDIFY-HQ-QR" },
    update: {
      isActive: true
    },
    create: {
      code: "ATTENDIFY-HQ-QR",
      title: "QR Absensi Kantor Pusat",
      location: "Kantor Pusat",
      isActive: true
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
