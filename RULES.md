# Project Rules (WAJIB dibaca sebelum mengeksekusi apa pun)

Aturan ini berlaku untuk semua agent, termasuk subagent dan tool otomatis.
Jika sebuah tugas tampak membutuhkan hal yang dilarang di bawah, **berhenti**
dan minta persetujuan user terlebih dahulu.

## 1. Jangan pernah mengubah schema database

DILARANG mengedit, membuat, atau menghapus:

- `prisma/schema.prisma`
- file apa pun di `prisma/migrations/**`
- file SQL/migration lain (mis. `*.sql` untuk DDL, `prisma/seed.ts` bila berisi perubahan struktur)

DILARANG menjalankan perintah yang mengubah database, termasuk (tidak terbatas pada):

- `prisma migrate *` (dev, reset, deploy, resolve, diff)
- `prisma db push`, `prisma db pull`, `prisma db execute`, `prisma db seed`
- `npx prisma ...` / `pnpm prisma ...` / `yarn prisma ...` dengan subcommand di atas
- DDL langsung via SQL: `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME`

Yang boleh: membaca schema, membaca migration, dan menulis *usulan perubahan*
(contoh: tampilkan diff yang diinginkan) untuk dijalankan sendiri oleh user.

## 2. Jangan pernah mengubah file .env

DILARANG mengedit, membuat, menghapus, atau menimpa:

- `.env`, `.env.local`, `.env.development`, `.env.production`, `.env.test`, dan semua `.env.*`
- file berisi secret/kredensial lain (mis. `*.pem`, `*.key`)

Jangan juga mencetak isi secret ke output, log, atau commit. Jika kode butuh
environment variable baru, tulis nama variabelnya saja dan minta user
menambahkannya sendiri.

## 3. Jika ragu

Prinsipnya: **jangan eksekusi**. Jelaskan apa yang dibutuhkan, tunjukkan
perintah/diff yang disarankan, lalu tunggu konfirmasi user.
