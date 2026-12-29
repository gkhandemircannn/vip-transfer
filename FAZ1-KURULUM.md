# Faz 1 — Güvenlik & Auth Değişiklikleri (Kurulum Notları)

Bu paket, projenin güvenlik altyapısını (JWT auth, şifre hash'leme, tenant izolasyonu)
yeniden yazılmış haliyle içerir. Kendi bilgisayarınızda çalıştırmadan önce aşağıdaki
adımları takip edin.

## 1) Backend (VipTransferAPI)

```bash
cd VipTransferAPI
dotnet restore
```

`Microsoft.AspNetCore.Authentication.JwtBearer` paketinin sürümünü (`10.0.11`) sizin
kurulu SDK'nız restore edemezse, aşağıdaki komutla kendi SDK'nızla uyumlu sürümü
otomatik ekleyin:

```bash
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

### Veritabanı migration'ı (ÖNEMLİ)

Şifreler artık hash'lenmiş olarak saklanıyor ve `AdminUsers` tablosuna varsayılan bir
süper admin kaydı eklendi. Bu değişikliklerin veritabanına yansıması için yeni bir
migration oluşturup uygulamanız gerekiyor:

```bash
dotnet ef migrations add SecurityHardening_JwtAndHashedPasswords
dotnet ef database update
```

Ardından:

```bash
dotnet run
```

### Varsayılan giriş bilgileri (yalnızca geliştirme ortamı)

| Panel | E-posta | Şifre |
|---|---|---|
| Süper Admin (`/super-admin`) | `superadmin@viptransfer.com` | `Admin123!` |
| Firma paneli örnek kullanıcı | `admin@firma.com` | `123456` |

**Production'a çıkmadan önce mutlaka değiştirin.** Ayrıca `appsettings.json`
içindeki `Jwt:Key` değerini `dotnet user-secrets` veya bir ortam değişkeni ile
production'da ayrı bir gizli anahtarla değiştirin — bu repodaki anahtar yalnızca
yerel geliştirme içindir.

## 2) Frontend

```bash
npm install
npm run dev
```

`.env` dosyanızda backend adresini özelleştirmek isterseniz:

```
VITE_API_URL=http://localhost:5158/api
VITE_API_URL_ROOT=http://localhost:5158
```

## 3) Bu fazda neler değişti?

- Şifreler artık PBKDF2 ile hash'leniyor (`VipTransferAPI/Services/PasswordHasher.cs`).
- Girişler gerçek JWT üretiyor; tüm panel uçları `[Authorize]` ile korunuyor.
- `X-TenantId` header'ı kaldırıldı — firma kimliği yalnızca token'dan okunuyor.
- `AppDbContext` içinde otomatik "global query filter" ile veritabanı seviyesinde
  firmalar arası veri sızıntısı engellendi.
- `TenantPanelController`'daki IDOR açığı (URL'den tenantId ile başka firmanın
  verisine erişim) kapatıldı.
- Tekrarlayan, korumasız `TenantsController` kaldırıldı.
- Müşteri tarafındaki (girişsiz) rezervasyon sitesi ile firma paneli uç noktaları
  birbirinden ayrıştırıldı (`PublicSite:TenantId` ayarı — bkz. aşağıdaki not).

## 4) Bilinen sınırlama / bir sonraki karar

Müşteri tarafındaki rezervasyon sitesi (ana sayfa) şu an hâlâ **tek bir firmaya**
(`appsettings.json` → `PublicSite:TenantId`) hizmet veriyor; her firmanın kendi
herkese açık rezervasyon sayfasına sahip olması (örn. `/kitap/firma-slug` veya
alt alan adı) ayrı bir mimari karar gerektiriyor ve Faz 3'te (Süper Admin SaaS
dönüşümü) ele alınacak.
