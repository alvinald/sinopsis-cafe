# Panduan Gaya Kode & UI (WAJIB DIBACA)

Berlaku untuk semua agent dan subagent. Sebelum menulis kode baru atau
mengubah komponen, ikuti aturan di bawah. Jika menemukan kode lama yang belum
sesuai, seragamkan saat file itu disentuh.

Referensi kanonik (ikuti pola persisnya):

| Area              | Contoh acuan                                        |
| ----------------- | --------------------------------------------------- |
| Header halaman    | `components/page/page-header.tsx`                   |
| Data table        | `components/data-table/datatable.tsx`               |
| Card              | `components/page/stock-in/stock-in-card.tsx`        |
| Form / dialog     | `components/page/stock-in/stock-in-form-dialog.tsx` |
| Halaman           | `app/admin/(protected)/stock-in/page.tsx`           |
| API route         | `app/api/stock-in/route.ts`                         |
| API route [id]    | `app/api/stock-in/[id]/route.ts`                    |
| Sidebar           | `components/app-sidebar.tsx`                        |

---

## 1. Bahasa & wording

Semua teks yang dilihat user **wajib bahasa Indonesia** dan konsisten memakai
istilah baku berikut:

| Jangan pakai         | Pakai            |
| -------------------- | ---------------- |
| Dashboard            | Dasbor           |
| Item                 | Barang           |
| Stock In             | Barang Masuk     |
| Stock Out            | Barang Keluar    |
| Stock Report         | Laporan Stok     |
| Schedule             | Jadwal           |
| Users                | Pengguna         |
| Role                 | Peran            |
| Success              | Berhasil         |
| Active / Inactive    | Aktif / Nonaktif |
| Pending              | Menunggu         |
| Received             | Diterima         |
| Cancelled            | Dibatalkan       |
| Add / Save / Delete  | Tambah / Simpan / Hapus |
| Edit                 | Ubah             |
| Cancel / Close       | Batal / Tutup    |
| Search               | Cari             |
| Export               | Ekspor           |

- Label tombol memakai kata kerja + objek: `Tambah Barang Masuk`,
  `Simpan Perubahan`, `Ya, terima`.
- Pesan validasi zod berbahasa Indonesia, contoh: `"Item wajib dipilih"`,
  `"Qty harus lebih dari 0"`.
- Toast: judul singkat, deskripsi kalimat lengkap diakhiri titik.
  `toast.success("Berhasil", { description: "Barang masuk berhasil dibuat." })`
  dan `toast.error(message)`.
- Empty state kalimat lengkap: `"Belum ada item."`,
  `"Tidak ada item cocok."`.
- Jangan mencampur bahasa dalam satu layar (mis. `"Item"` + `"Schedule"`).
  Nama route/URL tetap Inggris (`/admin/stock-in`); yang diterjemahkan hanya
  teks tampilan.

---

## 2. Struktur folder & penamaan

- File dan folder: `kebab-case` (`stock-in-form-dialog.tsx`, `stock-in/`).
- Komponen: `PascalCase` (`StockInCard`, `PageHeader`).
- Fungsi/variabel: `camelCase` (`refreshData`, `canSubmit`).
- Konstanta modul: `UPPER_SNAKE_CASE` (`STATUS_META`).
- Kolom table dibuat sebagai factory: `createItemColumns({ onEdit, onDelete, permissions })`
  di `components/page/<entity>/columns.tsx`.
- Halaman: `app/admin/(protected)/<entity>/page.tsx`; komponen halaman di
  `components/page/<entity>/`.
- Tipe & schema zod per entitas di `lib/types/<entity>-types.ts`:
  `XSchema`, `RequestXSchema`, `UpdateXSchema`, `DeleteXRequestSchema`,
  lalu `export type X = z.infer<typeof XSchema>`.
- Import memakai alias `@/`; urutan: `react`/`next` → library eksternal →
  `@/components` → `@/lib`. Gunakan `import type` untuk type-only.
- Dilarang `any`; pakai tipe dari `lib/types` atau `unknown` + guard.

---

## 3. Header halaman

Setiap halaman diawali `PageHeader` (jangan bikin header sendiri):

```tsx
<PageHeader
  className="mb-4"
  title="Barang Masuk"
  description="Kelola transaksi barang masuk dan penambahan stok."
  badge={<Badge variant="secondary">{items.length} barang</Badge>}
  actions={
    <Button size="sm" className="w-full sm:w-auto" onClick={openForm}>
      <Plus className="size-4" />
      Tambah Barang Masuk
    </Button>
  }
/>
```

- `title`: nama entitas, Title Case, bahasa Indonesia.
- `description`: satu kalimat, diakhiri titik.
- `badge`: opsional, jumlah data (`"12 barang"`) atau status memuat.
- `actions`: tombol utama (ikon `lucide-react` + label), batasi 1 aksi utama.
- Tombol aksi wajib cek permission: `can(session?.permissions, "ITEM:CREATE")`.

---

## 4. Data table

- Selalu pakai `DataTable` dari `components/data-table/datatable.tsx`; jangan
  susun `Table` manual di halaman.
- Props wajib: `columns`, `data`, `loading`, `getRowId`,
  `searchPlaceholder`, `emptyMessage` (bahasa Indonesia).
- Kolom didefinisikan di `columns.tsx` memakai `ColumnDef<DataTableFeatures, T>`
  dan `ColumnHeader` untuk header yang bisa sort.
- Kolom aksi di kanan: tombol ikon `size="icon-xs"` dengan `aria-label`
  Indonesia, urutan: lihat → ubah → hapus. Hapus selalu lewat konfirmasi.
- Angka uang/qty pakai `tabular-nums`; badge status memakai varian `Badge`.
- Mode server-side (manual pagination/sorting/filtering) hanya dipakai bila
  data memang dipaginasi dari API.

---

## 5. Card

- Container: `rounded-xl border border-border bg-card p-3 shadow-xs` (varian
  ringkas) atau `rounded-2xl` untuk card besar.
- Susunan isi card: judul/nomor → status pill → daftar ringkas → footer meta
  (pembuat, tanggal, jumlah) → aksi.
- Status pill memakai peta warna tetap:

  | Status    | Class                                          |
  | --------- | ---------------------------------------------- |
  | Menunggu  | `border-amber-200 bg-amber-50 text-amber-700`  |
  | Diterima  | `border-emerald-200 bg-emerald-50 text-emerald-700` |
  | Dibatalkan| `border-red-200 bg-red-50 text-red-700`        |
  | Aktif     | dot `bg-emerald-500`                           |
  | Nonaktif  | dot `bg-slate-400`                             |

- Nomor dokumen memakai `font-mono`; tanggal `dd MMM yyyy`; qty
  `tabular-nums`.
- Grid card: `grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3`.
- Card yang bisa diklik memakai `<article>`/`<Card>` + `onClick`; tombol di
  dalamnya wajib `event.stopPropagation()`.

---

## 6. Form & dialog

- Form memakai `Field` + `FieldLabel htmlFor` + `Input`/`Select`/`Combobox`;
  setiap input punya `id` unik, `placeholder` bahasa Indonesia, dan `required`
  bila wajib. Tinggi input `h-10`.
- Validasi ganda: zod di server + cek di client (`canSubmit`), pesan error
  ditampilkan di `<p className="text-sm text-destructive">`.
- Dialog memakai pola seragam: overlay `fixed inset-0 z-50 bg-black/40
  backdrop-blur-sm`, panel `rounded-2xl border border-border bg-card p-4
  shadow-2xl`, `role="dialog"`, `aria-modal`, `aria-labelledby`.
- Judul dialog: `"Tambah <Entitas>"` / `"Ubah <Entitas>"`; subjudul satu
  kalimat.
- Footer aksi: `Batal`/`Tutup` (variant outline) di kiri, aksi utama di kanan
  (`Simpan`, `Buat <Entitas>`, atau `Simpan Perubahan`).
- Saat menyimpan: tombol disabled + `Loader2` + teks `"Menyimpan..."`.
- Tutup dialog saat proses simpan berjalan harus dicegah.
- Setelah sukses: `toast.success`, reset form, refresh data, tutup dialog.
- Jangan memakai `alert()` / `confirm()` browser; pakai dialog komponen.

---

## 7. Alur halaman (`page.tsx`)

Urutan baku:

1. `"use client"` + import terurut (lihat §2).
2. Peta konstanta status (`STATUS_META`) dan helper format tanggal di atas
   komponen.
3. State: data, `loading`, `actionLoading`, filter, dialog, item terpilih.
4. `useEffect` fetch dengan flag `active`/`cancelled` untuk mencegah setState
   setelah unmount; `Promise.all` untuk beberapa endpoint.
5. Turunan data dengan `useMemo` (filter, grouping, kolom).
6. Handler: `refreshData`, `closeForm(refresh)`, `openForm`, `openDetail`,
   `handleExport`, aksi status.
7. Render: `if (loading) return <LoadingScreen />;` lalu `PageHeader` → filter
   → tab/status → konten (`DataTable` atau grid card) → dialog → `ConfirmDialog`.

- Semua panggilan `fetch` memeriksa `response.ok` dan mengambil
  `result?.error` untuk pesan toast.
- Aksi destruktif memakai `ConfirmDialog` dengan judul, deskripsi, dan
  `buttonText` bahasa Indonesia.

---

## 8. Skema `route.ts` (seragam seperti `stock-in`)

Semua route API wajib mengikuti bentuk berikut. Jangan mencampur gaya lain.

```ts
import { requireChangedPassword } from "@/lib/api-password-guard";
import { getSession } from "@/lib/auth";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { RequestXSchema, UpdateXSchema } from "@/lib/types/x-types";
import { NextRequest, NextResponse } from "next/server";

const xInclude = {
  createdBy: { select: { id: true, name: true } },
  items: { include: { item: { select: { id: true, name: true, unit: true } } } },
};

class XNotPendingError extends Error {}

function handleError(error: unknown, message: string) {
  console.error(message, error);

  if (error instanceof XNotPendingError) {
    return NextResponse.json({ error: "..." }, { status: 409 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Data ... tidak ditemukan" }, { status: 404 });
    }
  }

  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(request: NextRequest) {
  const guard = await requireChangedPassword(request);
  if (guard) return guard;
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Harap login ulang" }, { status: 401 });
  }

  try {
    const data = await prisma.x.findMany({ include: xInclude, orderBy: { createdAt: "desc" } });
    return NextResponse.json(data);
  } catch (error) {
    return handleError(error, "Gagal mengambil data ...");
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireChangedPassword(request);
  if (guard) return guard;
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Harap login ulang" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = RequestXSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data tidak valid", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const values = parsed.data;

  try {
    const created = await prisma.$transaction(async (tx) => {
      // hitung nomor dokumen, create + items, dst.
      return tx.x.findUniqueOrThrow({ where: { id }, include: xInclude });
    });

    return NextResponse.json({
      success: true,
      message: "Data berhasil disimpan",
      data: created,
    });
  } catch (error) {
    return handleError(error, "Gagal menyimpan data ...");
  }
}
```

Aturan turunan:

- Urutan method: `GET`, `POST`, `PUT`, `DELETE`; route `[id]` memakai
  `{ params }: { params: Promise<{ id: string }> }` + `const { id } = await params;`.
- Setiap handler diawali tiga baris guard yang identik:
  `requireChangedPassword` → `getSession` → cek `!session` (401,
  `"Harap login ulang"`).
- Parsing body: `await request.json().catch(() => null)` lalu
  `schema.safeParse(body)`; gagal → 400 `"Data tidak valid"` + `details`.
- Operasi multi-tabel memakai `prisma.$transaction`.
- Respons sukses: `GET` mengembalikan data langsung
  (`NextResponse.json(data)`), sedangkan `POST`/`PUT`/`DELETE` mengembalikan
  envelope `{ success: true, message, data }` dengan `message` berbahasa
  Indonesia. Respons gagal selalu `{ error: "<pesan Indonesia>" }`
  (tambahkan `details` hanya untuk validasi). Jangan mengembalikan pesan
  berbahasa Inggris.
- Kode status: `400` validasi, `401` belum login, `403` tanpa izin, `404`
  tidak ditemukan, `409` konflik/status tidak valid, `500` fallback.
- Error Prisma dipetakan: `P2002` duplikat (409/400), `P2003` relasi (409),
  `P2025` tidak ditemukan (404).
- Error non-terduga ditangani `handleError` + `console.error`; jangan biarkan
  error bocor ke client.
- Tidak ada komentar dekoratif; kode harus jelas dari penamaan.
- `include` yang dipakai berulang dijadikan konstanta modul (`xInclude`) dan
  dipakai di semua method.

---

## 9. Sidebar & navigasi

- `components/app-sidebar.tsx` adalah satu-satunya sumber menu.
- Semua `name`/`title` item menu dan label grup wajib bahasa Indonesia:
  `Dasbor`, grup `Persediaan`, `Barang`, `Barang Masuk`, `Barang Keluar`,
  `Laporan Stok`, grup `Karyawan`, `Jadwal`, grup `Pengaturan`, `Pengguna`,
  `Peran`.
- Grup menu: `title` + `icon` + daftar `items`; item aktif dihitung dari
  `pathname === url || pathname.startsWith(url + "/")`.
- Menu baru harus punya route yang benar-benar ada dan label mengikuti
  glosarium §1.

---

## 10. Checklist sebelum selesai

- [ ] Semua teks UI bahasa Indonesia, tidak ada istilah campuran.
- [ ] Header memakai `PageHeader`, table memakai `DataTable`, form memakai
      `Field` dan dialog standar.
- [ ] Kolom table di `columns.tsx`, tipe di `lib/types/<entity>-types.ts`.
- [ ] `route.ts` mengikuti skema §8 (guard, zod, `handleError`, respons).
- [ ] Tidak ada perubahan schema DB/migration dan file `.env*` (lihat
      `RULES.md`).
- [ ] Jalankan `npm run lint` dan pastikan bersih.
