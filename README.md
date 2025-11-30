# Weight & Training Tracker

Aplikasi web untuk mencatat dan memantau perkembangan olahraga serta berat badan pengguna. Dibangun dengan React dan Firebase.

## Fitur Utama

- ✅ **Pencatatan Berat Badan Harian** - Catat berat badan setiap hari
- ✅ **Catatan Aktivitas Olahraga** - Jogging, Push-up, Sit-up, Gym, dll
- ✅ **Target Berat Badan** - Set target dan lihat progress
- ✅ **Dashboard Statistik** - Grafik perubahan berat badan dan ringkasan aktivitas
- ✅ **Progress Bar** - Visualisasi progress menuju target
- ✅ **Riwayat Aktivitas** - Lihat semua catatan olahraga dan berat badan

## Teknologi

- **Frontend**: React 19
- **Backend**: Firebase (Authentication & Firestore)
- **Charts**: Chart.js dengan react-chartjs-2
- **Routing**: React Router DOM

## Setup & Instalasi

### 1. Install Dependencies

```bash
npm install
```

Atau jika ada masalah dengan PowerShell execution policy:

```bash
npm install react-router-dom firebase chart.js react-chartjs-2
```

### 2. Setup Firebase

1. Buat project baru di [Firebase Console](https://console.firebase.google.com/)
2. Enable **Authentication** dengan metode **Email/Password**
3. Buat **Firestore Database** (mode: Production atau Test)
4. Copy konfigurasi Firebase Anda
5. Buka `src/firebase/config.js` dan ganti dengan konfigurasi Anda:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### 3. Firestore Security Rules

Set security rules di Firebase Console > Firestore Database > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Weights collection - users can only read/write their own data
    match /weights/{weightId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    
    // Exercises collection - users can only read/write their own data
    match /exercises/{exerciseId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

### 4. Firestore Indexes

Firestore akan meminta Anda membuat index untuk query yang menggunakan `orderBy`. Ikuti link yang muncul di console browser untuk membuat index otomatis, atau buat manual di Firebase Console > Firestore Database > Indexes.

Index yang diperlukan:
- Collection: `weights`
  - Fields: `userId` (Ascending), `date` (Descending)
  
- Collection: `exercises`
  - Fields: `userId` (Ascending), `date` (Descending)

### 5. Jalankan Aplikasi

```bash
npm start
```

Aplikasi akan berjalan di `http://localhost:3000`

## Struktur Aplikasi

```
src/
├── components/          # Komponen reusable
│   ├── PrivateRoute.js
│   ├── ProgressBar.js
│   ├── StatsCard.js
│   └── WeightChart.js
├── context/            # React Context
│   └── AuthContext.js
├── firebase/           # Firebase configuration
│   └── config.js
├── pages/              # Halaman aplikasi
│   ├── Dashboard.js
│   ├── History.js
│   ├── Input.js
│   ├── Login.js
│   ├── ProfileSetup.js
│   └── Register.js
├── App.js              # Main app component dengan routing
└── index.js            # Entry point
```

## Alur Aplikasi

1. **Registrasi/Login** - Buat akun atau login
2. **Setup Profil** - Isi tinggi, berat awal, dan target berat badan
3. **Dashboard** - Lihat statistik, grafik, dan progress
4. **Input Data** - Tambah berat badan atau aktivitas olahraga
5. **History** - Lihat riwayat semua aktivitas

## Fitur Detail

### Pencatatan Berat Badan
- Input berat badan dalam kg
- Otomatis tersimpan dengan timestamp
- Tampil di grafik dan dashboard

### Pencatatan Olahraga
- Berbagai jenis olahraga: Jogging, Push-up, Sit-up, Gym, Cycling, Swimming, Yoga
- Durasi untuk olahraga kardio (menit)
- Repetisi untuk olahraga kekuatan (reps)

### Dashboard
- Statistik ringkas (berat saat ini, target, total latihan)
- Progress bar menuju target berat badan
- Grafik tren berat badan 30 hari terakhir

### History
- Filter berdasarkan: All, Weights, atau Exercises
- Tampilan kronologis semua aktivitas
- Informasi lengkap setiap entry

## Development

### Build untuk Production

```bash
npm run build
```

### Deploy

Aplikasi bisa di-deploy ke:
- **Vercel** (recommended untuk React)
- **Netlify**
- **Firebase Hosting**

Untuk Firebase Hosting:
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Catatan Penting

- Pastikan Firebase Authentication dan Firestore sudah diaktifkan
- Set security rules dengan benar untuk keamanan data
- Buat index yang diperlukan untuk query Firestore
- Ganti konfigurasi Firebase di `src/firebase/config.js`

## License

MIT
