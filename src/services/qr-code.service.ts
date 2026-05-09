import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { env } from "../config/env";
import { AppError } from "../errors/app-error";
import { prisma } from "../lib/prisma";
import type { CreateQrCodeInput } from "../validations/schemas";

const DISPLAY_QR_PREFIX = "ATTENDIFY-DISPLAY-";

type DisplayQrCodeOptions = {
  forceRefresh?: boolean;
};

export async function listQrCodes() {
  return prisma.qrCode.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function createQrCode(input: CreateQrCodeInput) {
  return prisma.qrCode.create({
    data: {
      code: input.code,
      title: input.title,
      location: input.location ?? null,
      isActive: input.isActive ?? true,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null
    }
  });
}

export async function updateQrCodeStatus(id: string, isActive: boolean) {
  const existingQrCode = await prisma.qrCode.findUnique({
    where: { id }
  });

  if (!existingQrCode) {
    throw new AppError("QR code not found", 404);
  }

  return prisma.qrCode.update({
    where: { id },
    data: { isActive }
  });
}

export async function getCurrentDisplayQrCode(options: DisplayQrCodeOptions = {}) {
  const now = new Date();

  const qrCode = await prisma.$transaction(async (tx) => {
    if (!options.forceRefresh) {
      const activeQrCode = await tx.qrCode.findFirst({
        where: {
          code: {
            startsWith: DISPLAY_QR_PREFIX
          },
          isActive: true,
          expiresAt: {
            gt: now
          }
        },
        orderBy: {
          expiresAt: "desc"
        }
      });

      if (activeQrCode) {
        return activeQrCode;
      }
    }

    await tx.qrCode.updateMany({
      where: {
        code: {
          startsWith: DISPLAY_QR_PREFIX
        },
        isActive: true
      },
      data: {
        isActive: false,
        expiresAt: now
      }
    });

    return tx.qrCode.create({
      data: {
        code: `${DISPLAY_QR_PREFIX}${randomUUID()}`,
        title: "QR Absensi Display",
        location: "Attendance Display",
        isActive: true,
        expiresAt: new Date(now.getTime() + env.qrCodeTtlSeconds * 1000)
      }
    });
  });

  const payload = JSON.stringify({
    type: "ATTENDANCE_QR",
    code: qrCode.code,
    expiresAt: qrCode.expiresAt?.toISOString() ?? null
  });

  const qrImageDataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 520,
    color: {
      dark: "#111827",
      light: "#FFFFFFFF"
    }
  });

  return {
    id: qrCode.id,
    code: qrCode.code,
    title: qrCode.title,
    location: qrCode.location,
    isActive: qrCode.isActive,
    expiresAt: qrCode.expiresAt?.toISOString() ?? null,
    serverTime: new Date().toISOString(),
    refreshIntervalSeconds: env.qrCodeTtlSeconds,
    payload,
    qrImageDataUrl
  };
}
