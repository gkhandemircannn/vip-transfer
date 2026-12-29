# VIP Transfer — Transfer Yönetim Platformu

Havalimanı/şehir içi VIP transfer firması için araç, şoför ve rezervasyon
yönetimi. .NET 10 Web API backend + React (Vite) frontend. **Tek bir firmaya
özel** olarak kurulmuştur (çoklu firma/SaaS katmanı yoktur).

## Mimari Özet

```
├── VipTransferAPI/        # .NET 10 Web API (backend)
│   ├── Controllers/       # REST uçları (Auth, Vehicles, Locations, Bookings, ...)
│   ├── Models/             # EF Core entity'leri
│   ├── Services/           # JWT, şifre hash'leme
│   ├── Data/                # AppDbContext
│   └── Migrations/         # EF Core migration geçmişi
├── src/                    # React frontend
│   ├── pages/               # Rota bazlı sayfalar (Home, Admin/*, Login)
│   ├── components/          # Yeniden kullanılabilir bileşenler
│   ├── context/              # Dil (TR/EN) context'i
│   └── data/                  # Statik/varsayılan (fallback) veriler
└── operasyon/               # Yedekleme scripti, KVKK/sözleşme taslakları
```

### İki panel

| Panel | Adres | Kim kullanır |
|---|---|---|
| Herkese açık site | `/` | Müşteriler (rezervasyon yapar) |
| Firma paneli | `/login` → `/admin` | Firma personeli (araç/şoför/rezervasyon yönetimi) |

### Güvenlik

- Şifreler PBKDF2 ile hash'lenir (düz metin asla saklanmaz).
- Kimlik doğrulama JWT Bearer token ile yapılır.
- Veritabanı tasarımı çok-firmalı bir yapıdan miras kaldığı için içeride
  görünmez bir "firma kimliği" alanı vardır — **bu sizi hiçbir şekilde
  etkilemez**, günlük kullanımda fark etmezsiniz, sadece kodun bir versiyon
  önce çoklu firma desteği için hazırlanmış olmasının kalıntısıdır.

## Kurulum

### Backend

```bash
cd VipTransferAPI
dotnet restore
dotnet ef database update
dotnet run
```

API varsayılan olarak `http://localhost:5158` üzerinde çalışır.

### Not: Tek firma kaydı

Bu proje tek bir firma için kurulmuştur. `appsettings.json` → `PublicSite.TenantId`
zaten sizin firmanıza (`Id: 8`, "Vip Transfer") ayarlanmış durumdadır — normal
kullanımda buna dokunmanız gerekmez. (Yalnızca sıfırdan, farklı bir veritabanıyla
kurulum yapıyorsanız: `Tenants` tablosundaki firma satırının `Id` değeriyle bu
ayarın eşleştiğinden emin olun.)

### Frontend

```bash
npm install
npm run dev
```

Varsayılan olarak `http://localhost:5173` üzerinde çalışır.
`.env` ile backend adresini özelleştirebilirsiniz:

```
VITE_API_URL=http://localhost:5158/api
VITE_API_URL_ROOT=http://localhost:5158
```

> API çalışmıyorsa herkese açık site otomatik olarak örnek (fallback)
> araç/konum verileriyle çalışmaya devam eder — kurulum sırasında sayfanın
> boş görünmesini engeller.

### Giriş bilgileri

Firma personeli girişi, veritabanınızdaki `Users` tablosunda kayıtlı e-posta/
şifre ile yapılır (örn. `viptransfer@admin.com`). Şifrenizi hatırlamıyorsanız
bana haber verin, yeni bir hash üretip SQL ile sıfırlayabiliriz.

**appsettings.json içindeki `Jwt:Key` değerini production'a çıkmadan önce
`dotnet user-secrets` veya bir ortam değişkeniyle mutlaka değiştirin.**

## Yeni bir kullanıcı (personel) nasıl eklenir?

Süper Admin paneli olmadığı için yeni bir firma personeli hesabı doğrudan
veritabanına eklenir. Örnek SQL (şifre burada `123456` için hazır hash'i
kullanır — kendi şifreniz için bana sorabilir ya da mevcut bir hash'i
kopyalayabilirsiniz):

```sql
INSERT INTO Users (TenantId, Username, Email, PasswordHash, IsActive)
VALUES (8, 'Personel Adı', 'personel@firma.com',
        '100000.Aba53hsLKc4dqsiAaInHPQ==.5WrQ1H84k36wfK+QSPi+Qc0hMKAkh4M7rdLrgB9fgUk=', 1);
```

(`TenantId` değerini kendi firma kaydınızın ID'siyle değiştirin — genelde `1`'dir.)

## Operasyon (satışa/canlıya çıkmadan önce)

`/operasyon` klasöründe yedekleme scripti, izleme rehberi ve KVKK/hizmet
sözleşmesi taslakları bulunur — bkz. `operasyon/OPERASYON-REHBERI.md`.
