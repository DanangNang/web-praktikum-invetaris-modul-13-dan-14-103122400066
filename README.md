# Modul 13 — Integrasi AI (Gemini API) pada Inventaris Toko

##  Nama : Rahmadanis Danang Kumala
##  NIM : 103122400066
##  Kelas : SE 08 02

Implementasi fitur **AI Product Composer** menggunakan **NestJS** sebagai *authenticated proxy* (pola BFF) ke **Google Gemini API (`gemini-3.5-flash-lite`)** dan **React/Vite** di sisi frontend dengan prinsip *human-in-the-loop*.

## 3. Pengujian Backend (REST Client)

| No | Skenario | Endpoint | Status Diharapkan | Hasil |
|----|----------|----------|-------------------|-------|
| 1 | Register akun baru | `POST /auth/register` | `201 Created` | ✅ Lulus |
| 2 | Login & ambil JWT | `POST /auth/login` | `200 OK` (`accessToken`) | ✅ Lulus |
| 3 | Parse produk dengan token valid | `POST /ai/parse-product` | `200 OK` (JSON terstruktur) | ✅ Lulus |
| 4 | Parse produk tanpa token | `POST /ai/parse-product` | `401 Unauthorized` | ✅ Lulus |
| 5 | Validasi teks terlalu pendek (< 3 karakter) | `POST /ai/parse-product` | `400 Bad Request` | ✅ Lulus |

### Bukti Pengujian
- **Login / Register (`201 Created` / `200 OK`):**  
  ![Bukti Auth](./ss/Test_1_mod13.png)
- **AI Parse Product (`200 OK`):**  
  ![Hasil AI Parse Product](./ss/Test_3_mod13.png)
- **Proteksi JWT (`401 Unauthorized`):**  
  ![Hasil 401 Unauthorized](./ss/Test_4_mod13.png)

## 4. Uji End-to-End (Frontend React → Backend NestJS → Gemini API)

| Langkah | Aksi Pengguna | Hasil yang Diharapkan | Status |
|---------|---------------|-----------------------|--------|
| 1 | Login di `http://localhost:5173` dengan akun terdaftar | Masuk ke halaman **Inventaris Toko** | ✅ Lulus |
| 2 | Tambah kategori `Minuman` di card **Kategori** | Chip `Minuman (0)` muncul & tersedia di dropdown | ✅ Lulus |
| 3 | Ketik kalimat bebas di **Tambah Produk dari Bahasa Natural (AI)**, contoh: `tambah Teh Botol Sosro SKU TB-02 harga 5 ribu stok 35 kategori Minuman` | Tombol berubah jadi `Memproses...` lalu selesai tanpa error | ✅ Lulus |
| 4 | Cek form **Tambah Produk** (prinsip *human-in-the-loop*) | Field `Nama`, `SKU`, `Harga`, `Stok`, dan `Kategori` terisi otomatis sesuai draft AI | ✅ Lulus |
| 5 | Koreksi bila perlu, lalu klik **Tambah Produk** | Produk tersimpan ke PostgreSQL & tampil di tabel **Daftar Produk** | ✅ Lulus |

### Bukti Uji End-to-End
- **Draft otomatis dari AI di form:**  
  ![Draft AI di Frontend](./ss/fe_test_1_mod13.png)
- **Produk berhasil tersimpan di tabel Daftar Produk:**  
  ![Produk Tersimpan](./ss/fe_test_2_mod13.png)