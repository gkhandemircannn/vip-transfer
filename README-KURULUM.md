# VIP Transfer — Kurulum & Değişiklik Notları

## 1) Backend (VipTransferAPI)

```bash
cd VipTransferAPI
dotnet restore
```

`Microsoft.AspNetCore.Authentication.JwtBearer` paketi sizin SDK'nızla restore
olmazsa:
```bash
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

### Migration (ÖNEMLİ — ilk kurulumda mutlaka çalıştırın)

```bash
dotnet ef migrations add SecurityAndPanelMerge
dotnet ef database update
dotnet run
```

### Varsayılan giriş bilgileri (yalnızca geliştirme ortamı)

| Panel | Adres | E-posta | Şifre |
|---|---|---|---|
| Süper Admin | `/super-admin` | `superadmin@viptransfer.com` | `Admin123!` |
| Firma paneli (örnek) | `/login` → `/admin` | `admin@firma.com` | `123456` |

**Production'a çıkmadan önce mutlaka değiştirin.** `appsettings.json` içindeki
`Jwt:Key` değerini production'da `dotnet user-secrets` veya ortam değişkeniyle
değiştirin — bu repodaki anahtar yalnızca yerel geliştirme içindir.

## 2) Frontend

```bash
npm install
npm run dev
```

`.env` ile backend adresini özelleştirebilirsiniz:
```
VITE_API_URL=http://localhost:5158/api
VITE_API_URL_ROOT=http://localhost:5158
```

## 3) Firma girişi artık TEK bir yerden yapılıyor

Önceki sürümde iki paralel, birbirinden habersiz "firma girişi" sistemi vardı
(`/login` → `Users` tablosu, `/tenant-panel` → `Tenants` tablosu). Bu karışıklığa
son verildi:

- **Tek giriş noktası:** `/login` → `/admin`. Firma personeli buradan girer.
- `Tenants` tablosu artık bir "giriş" mekanizması değil, yalnızca **Süper Admin'in
  yönettiği firma/sözleşme kaydı** (firma adı, sözleşme bedeli, durum vb.).
- Bir firma için gerçek kullanıcı girişi `Users` tablosunda tutulur ve
  `TenantId` ile o firmaya bağlanır. Yeni bir firma eklediğinizde, o firmanın
  personeli için ayrıca bir `Users` kaydı (SQL ile veya ileride eklenecek bir
  "kullanıcı davet et" ekranıyla) oluşturmanız gerekir.
- `TenantDashboard.jsx` ve `TenantPanelController.cs` tamamen kaldırıldı.

## 4) `/admin` paneline eklenen yeni bölümler

Eski `TenantDashboard`'da olup `/admin`'de karşılığı olmayan iki özellik,
aynı güvenlik/izolasyon mantığıyla buraya taşındı:

- **Şoförler** (`/admin/drivers`) — `DriversController`
- **Kurumsal Rezervasyon** (`/admin/bookings`) — telefonla/manuel alınan
  talepler için, `BookingsController`

Araç ve (web sitesinden gelen) rezervasyon yönetimi zaten `/admin/vehicles`
ve `/admin/reservations` altında mevcuttu, değişmedi.

## 5) Güvenlik özeti (önceki fazda yapıldı)

- Şifreler PBKDF2 ile hash'leniyor, gerçek JWT authentication var.
- Tenant kimliği yalnızca doğrulanmış token'dan okunuyor (spoofable header yok).
- `AppDbContext`'te global query filter ile veritabanı seviyesinde firmalar
  arası veri sızıntısı engelleniyor.
- Süper admin panelinde rol bazlı yetkilendirme (`SuperAdmin` / `Finance` /
  `Support` / `Moderator`).

## 6) Bilinen sınırlama

Müşteri tarafındaki (girişsiz) rezervasyon sitesi hâlâ tek bir firmaya
(`appsettings.json` → `PublicSite:TenantId`) hizmet veriyor. Her firmanın kendi
herkese açık rezervasyon sayfasına sahip olması (`/kitap/firma-slug` gibi) ayrı
bir tasarım kararı gerektirir — ikinci firma eklemeden önce haber verin,
mevcut yapıyı bozmadan ekleriz.

## 7) Satışa hazırlık — operasyon dosyaları

`/operasyon` klasöründe şunlar hazır:

- **`OPERASYON-REHBERI.md`** — yedekleme kurulumu, dış izleme (uptime
  monitoring) kurulumu ve "bir şeyler ters giderse ne yapılır" rehberi +
  satış öncesi son kontrol listesi
- **`yedekle.ps1`** — otomatik veritabanı yedekleme scripti (Windows Görev
  Zamanlayıcı ile bağlanır)
- **`Gizlilik-ve-KVKK-Taslagi.md`** — KVKK aydınlatma metni / gizlilik
  politikası taslağı (avukat onayı gerekir)
- **`Hizmet-Sozlesmesi-Taslagi.md`** — müşteri firmayla imzalanacak SaaS
  hizmet sözleşmesi taslağı (avukat onayı gerekir)

Backend'e ayrıca dış izleme servisleri (UptimeRobot vb.) için `GET /health`
adresi eklendi — sunucu ve veritabanı bağlantısını kontrol eder.

**Bu dört dosya işi %100 bitirmiyor** — özellikle sözleşme ve KVKK metinleri
gerçek bir avukat/danışman tarafından gözden geçirilmeden müşteriyle
imzalanmamalı. Ama satışa çıkmadan önce elinizde sağlam bir başlangıç noktası
olsun diye hazırlandı.
