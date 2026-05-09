export function normalizeQrCode(rawQrCode: string): string {
  const trimmed = rawQrCode.trim();

  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const code =
      parsed.code ??
      parsed.qrCode ??
      parsed.attendanceQrCode ??
      parsed.attendance_code;

    if (typeof code === "string" && code.trim().length > 0) {
      return code.trim();
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}
