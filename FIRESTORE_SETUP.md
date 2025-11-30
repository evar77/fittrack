# Setup Firestore Security Rules

Error "Missing or insufficient permissions" terjadi karena Firestore Security Rules belum dikonfigurasi.

## Cara Setup Security Rules

### Metode 1: Melalui Firebase Console (Recommended)

1. **Buka Firebase Console**
   - Kunjungi: https://console.firebase.google.com/
   - Pilih project Anda: `fitrackcloud`

2. **Buka Firestore Database**
   - Di sidebar kiri, klik **Firestore Database**
   - Klik tab **Rules** di bagian atas

3. **Copy dan Paste Rules berikut:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user owns the document
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection - users can only read/write their own data
    match /users/{userId} {
      allow read, write: if isOwner(userId);
    }
    
    // Weights collection - users can only read/write their own data
    match /weights/{weightId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    
    // Exercises collection - users can only read/write their own data
    match /exercises/{exerciseId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update, delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
  }
}
```

4. **Klik "Publish"** untuk menyimpan rules

### Metode 2: Temporary Rules untuk Testing (TIDAK DISARANKAN untuk Production)

Jika Anda hanya ingin test aplikasi tanpa security (HANYA untuk development):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**PERINGATAN:** Rules ini hanya untuk testing! Setiap user yang login bisa akses semua data. Jangan gunakan di production!

## Setup Firestore Indexes

Setelah rules di-setup, Anda mungkin perlu membuat indexes untuk query yang menggunakan `orderBy`.

### Cara Membuat Index:

1. Saat pertama kali menggunakan aplikasi, browser akan menampilkan error dengan link untuk membuat index
2. Klik link tersebut - akan membuka Firebase Console dengan form index yang sudah diisi
3. Klik "Create Index"
4. Tunggu beberapa menit sampai index selesai dibuat

### Atau Buat Manual:

1. Buka Firebase Console > Firestore Database > Indexes
2. Klik "Create Index"
3. Buat index berikut:

**Index 1:**
- Collection ID: `weights`
- Fields to index:
  - `userId` (Ascending)
  - `date` (Descending)
- Query scope: Collection

**Index 2:**
- Collection ID: `exercises`
- Fields to index:
  - `userId` (Ascending)
  - `date` (Descending)
- Query scope: Collection

## Verifikasi Setup

Setelah rules dan indexes dibuat:

1. Refresh aplikasi di browser
2. Coba login atau register
3. Error "Missing or insufficient permissions" seharusnya sudah hilang

## Troubleshooting

### Masih Error?
- Pastikan Authentication sudah diaktifkan di Firebase Console
- Pastikan Email/Password sign-in method sudah enabled
- Pastikan rules sudah di-publish (bukan hanya disimpan)
- Cek browser console untuk error detail
- Pastikan user sudah login sebelum mengakses data

### Index Error?
- Pastikan index sudah dibuat dan statusnya "Enabled"
- Tunggu beberapa menit jika index masih "Building"
- Refresh aplikasi setelah index selesai

