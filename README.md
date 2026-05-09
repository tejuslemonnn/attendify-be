# Attendify Backend

Backend API untuk aplikasi mobile absensi berbasis QR menggunakan Node.js, Express, TypeScript, Prisma, dan PostgreSQL.

## Fitur

- Scan QR langsung dari halaman utama aplikasi mobile.
- Scan pertama pada tanggal yang sama menjadi absensi `IN`.
- Scan kedua pada tanggal yang sama menjadi absensi `OUT`.
- Setelah scan, API mengembalikan tabel history absensi karyawan per bulan.
- History absensi harian semua karyawan dengan filter tanggal.
- CRUD dasar untuk data karyawan dan QR code.

## Setup

```bash
npm install
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Server default berjalan di:

```text
http://localhost:3000
```

Contoh data seed:

- Karyawan: `EMP-001`, `EMP-002`
- QR code: `ATTENDIFY-HQ-QR`

## Halaman QR Display

Halaman FE untuk menampilkan QR absensi tersedia di:

```text
http://localhost:3000/qr-display
```

Halaman ini mengambil QR aktif dari backend dan refresh otomatis saat masa berlaku QR habis. Default masa berlaku QR adalah 60 detik dari `QR_CODE_TTL_SECONDS`.

Endpoint yang dipakai halaman:

```http
GET /api/qr-codes/display/current
```

Response mengandung `qrImageDataUrl`, `payload`, `expiresAt`, dan `refreshIntervalSeconds`. QR yang lama akan ditandai tidak aktif saat QR display baru dibuat, dan endpoint scan juga menolak QR yang sudah melewati `expiresAt`.

## Environment

Salin `.env.example` ke `.env` jika belum ada.

```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/attendify?schema=public"
ATTENDANCE_TIME_ZONE="Asia/Jakarta"
QR_CODE_TTL_SECONDS=60
```

Pastikan database PostgreSQL lokal sudah ada sebelum menjalankan migration:

```bash
createdb -h localhost -U postgres attendify
```

## Endpoint

### Health Check

```http
GET /health
```

### List Karyawan

```http
GET /api/employees
```

### Tambah Karyawan

```http
POST /api/employees
Content-Type: application/json

{
  "employeeCode": "EMP-003",
  "name": "Rina Lestari",
  "email": "rina@attendify.test",
  "position": "QA Engineer"
}
```

### List QR Code

```http
GET /api/qr-codes
```

### Tambah QR Code

```http
POST /api/qr-codes
Content-Type: application/json

{
  "code": "ATTENDIFY-BRANCH-01",
  "title": "QR Absensi Cabang 01",
  "location": "Cabang 01",
  "isActive": true
}
```

### Aktifkan atau Nonaktifkan QR Code

```http
PATCH /api/qr-codes/:id/status
Content-Type: application/json

{
  "isActive": false
}
```

### Scan QR Absensi

Gunakan `employeeCode` atau `employeeId`. Field `qrCode` boleh berisi string langsung atau JSON QR payload yang memiliki key `code` atau `qrCode`.

```http
POST /api/attendance/scan
Content-Type: application/json

{
  "employeeCode": "EMP-001",
  "qrCode": "ATTENDIFY-HQ-QR"
}
```

Response scan pertama:

```json
{
  "status": "success",
  "data": {
    "action": "CHECK_IN",
    "message": "Check in recorded successfully",
    "attendance": {
      "tanggal": "2026-05-09",
      "jamAbsensiIn": "08:00:00",
      "jamAbsensiOut": null,
      "totalJamKerja": null
    },
    "monthlyHistory": {
      "columns": ["tanggal", "jamAbsensiIn", "jamAbsensiOut", "totalJamKerja"],
      "items": []
    }
  }
}
```

Scan kedua di tanggal yang sama akan mengisi `jamAbsensiOut` dan `totalJamKerja`.

### History Absensi Hari Ini atau Tanggal Tertentu

```http
GET /api/attendance/daily
GET /api/attendance/daily?date=2026-05-09
```

### History Absensi Bulanan Karyawan

```http
GET /api/attendance/monthly?employeeCode=EMP-001&month=2026-05
GET /api/attendance/monthly?employeeId=EMPLOYEE_ID&month=2026-05
```

Response `items` cocok untuk tabel di halaman scan QR:

```json
[
  {
    "tanggal": "2026-05-09",
    "jamAbsensiIn": "08:00:00",
    "jamAbsensiOut": "17:00:00",
    "totalJamKerja": "09:00"
  }
]
```

## Catatan Mobile Flow

- Home page mobile bisa langsung membuka scanner.
- Bottom navigation:
  - Scan QR: panggil `POST /api/attendance/scan`, lalu render `data.monthlyHistory.items`.
  - History: panggil `GET /api/attendance/daily?date=YYYY-MM-DD`.
- Untuk production, `employeeId` sebaiknya diambil dari token login, bukan dikirim manual dari client.
