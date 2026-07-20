# Tugas 9: API Todo dengan NestJS + MySQL (XAMPP) + TypeORM

## 1. Struktur Proyek

```
todo-api/
├── src/
│   ├── common/
│   │   └── filters/
│   │       └── http-exception.filter.ts   # format error 404/400 konsisten
│   ├── todo/
│   │   ├── dto/
│   │   │   ├── create-todo.dto.ts         # validasi POST
│   │   │   ├── update-todo.dto.ts         # validasi PUT (partial)
│   │   │   └── filter-todo.dto.ts         # validasi query ?completed=
│   │   ├── todo.entity.ts                 # Entity -> tabel `todo`
│   │   ├── todo.controller.ts             # Endpoint /api/v1/todos
│   │   ├── todo.service.ts                # Logic + Repository TypeORM
│   │   └── todo.module.ts
│   ├── app.module.ts                      # Koneksi TypeORM ke MySQL
│   └── main.ts                            # ValidationPipe global
├── .env                                    # Konfigurasi DB
├── package.json
├── tsconfig.json
├── nest-cli.json
└── Todo-API.postman_collection.json       # Import ke Postman untuk testing
```

## 2. Setup XAMPP + MySQL

1. Buka **XAMPP Control Panel**, start service **MySQL** (dan **Apache** jika ingin pakai phpMyAdmin).
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`), buat database baru bernama:
   ```
   todo_db
   ```
   (Tidak perlu membuat tabel manual — TypeORM akan membuatnya otomatis lewat `synchronize: true`.)
3. Sesuaikan file `.env` bila konfigurasi MySQL kamu berbeda (default XAMPP: user `root`, password kosong):
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=
   DB_DATABASE=catatan_db
   PORT=3000
   ```

## 3. Instalasi & Menjalankan

```bash
# 1. Install dependencies
npm install

# 2. Jalankan mode development (auto reload)
npm run start:dev

# atau mode biasa
npm run start
```

Jika berhasil, akan muncul log:
```
 Todo API berjalan di http://localhost:3000/api/v1/todos
```

Cek di phpMyAdmin → database `todo_db` → tabel `todo` sudah otomatis terbentuk sesuai Entity.

## 4. Dokumentasi Endpoint

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST   | `/api/v1/todos` | Tambah todo baru (dengan validasi) |
| GET    | `/api/v1/todos` | Ambil semua todo |
| GET    | `/api/v1/todos?completed=true` | Filter todo yang sudah selesai |
| GET    | `/api/v1/todos?completed=false` | Filter todo yang belum selesai |
| GET    | `/api/v1/todos/:id` | Ambil todo berdasarkan ID |
| PUT    | `/api/v1/todos/:id` | Update todo |
| DELETE | `/api/v1/todos/:id` | Hapus todo |

### Contoh Body POST/PUT
```json
{
  "title": "Belajar NestJS",
  "description": "Mempelajari TypeORM dan MySQL",
  "priority": "high",
  "dueDate": "2026-07-10"
}
```

### Aturan Validasi

| Field | Validasi |
|-------|----------|
| title | wajib diisi, string, maksimal 100 karakter |
| description | opsional, string |
| priority | opsional, hanya boleh: `low`, `medium`, `high` |
| dueDate | opsional, format tanggal valid (`YYYY-MM-DD`) |

`ValidationPipe` global diaktifkan dengan:
- `whitelist: true` → field yang tidak terdaftar di DTO otomatis dibuang
- `forbidNonWhitelisted: true` → request dengan field asing akan ditolak (400)
- `transform: true` → payload otomatis dikonversi ke tipe data DTO

### Contoh Response Error

**404 Not Found** (GET/PUT/DELETE dengan id yang tidak ada):
```json
{
  "statusCode": 404,
  "timestamp": "2026-07-03T10:00:00.000Z",
  "path": "/api/v1/todos/9999",
  "method": "GET",
  "message": "Todo dengan id 9999 tidak ditemukan"
}
```

**400 Bad Request** (validasi gagal, misal title kosong):
```json
{
  "statusCode": 400,
  "timestamp": "2026-07-03T10:00:00.000Z",
  "path": "/api/v1/todos",
  "method": "POST",
  "message": [
    "title tidak boleh kosong",
    "title harus berupa string"
  ]
}
```

**400 Bad Request** (id bukan angka, contoh `/api/v1/todos/abc`):
```json
{
  "statusCode": 400,
  "timestamp": "2026-07-03T10:00:00.000Z",
  "path": "/api/v1/todos/abc",
  "method": "GET",
  "message": "Validation failed (numeric string is expected)"
}
```

## 5. Testing dengan Postman

Import file **`Todo-API.postman_collection.json`** ke Postman (File → Import).
Collection berisi 14 request siap pakai, mencakup skenario:

- ✅ Create valid
- ❌ Create invalid: title kosong
- ❌ Create invalid: priority di luar enum
- ❌ Create invalid: field asing (forbidNonWhitelisted)
- ✅ Get all
- ✅ Get filter `completed=true` / `completed=false`
- ✅ Get by ID valid
- ❌ Get by ID → 404 Not Found
- ❌ Get by ID → 400 Bad Request (id bukan angka)
- ✅ Update valid
- ❌ Update → 404 Not Found
- ✅ Delete valid
- ❌ Delete → 404 Not Found

Jalankan `npm run start:dev` terlebih dahulu sebelum menjalankan collection ini di Postman.

## 6. Catatan

- `synchronize: true` pada TypeORM dipakai supaya tabel otomatis terbentuk dari Entity — cocok untuk pengembangan/tugas, **jangan** dipakai di lingkungan production (gunakan migration).
- Semua operasi CRUD memakai **Repository pattern** bawaan TypeORM (`todoRepository.create/save/find/findOne/remove`).
