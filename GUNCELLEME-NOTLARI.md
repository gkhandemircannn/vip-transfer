# Güncelleme Notları — 29 Eylül 2026

Sadece frontend değişti. Backend ve veritabanında değişiklik YOK (migration gerekmez).

## Kurulum
1. Bu paketteki dosyaları proje klasörünün üzerine kopyalayın (aynı yollar).
2. `npm run build` → oluşan `dist/` klasörünü Plesk'te sitenin kök klasörüne yükleyin.
   `web.config` zaten dist içinde; /blog adresleri onunla çalışır.

## Yapılanlar
### 1. Sitede fiyat kalmadı
- Popüler rotalar kartlarında ve firma panelinde (rota eklerken fiyat sorulmuyor) fiyat yerine "Rezervasyon Yap" yazıyor.
- Rezervasyon adımında araç fiyat etiketi ve tur fiyatı kaldırıldı; fiyat sorgusu artık yapılmıyor.
- "Sabit fiyat / gizli ücret yok / iade" gibi metinler 8 dilde değiştirildi, meta açıklamalar güncellendi.
- Firma panelindeki fiyat ekranları olduğu gibi duruyor (sadece müşteri tarafı gizlendi).

### 2. Yeni ana sayfa bölümleri
- **Öne Çıkanlar** (menüde "Hizmetler"): 8 hizmet kartı + WhatsApp'a hazır mesajla giden "Online Bilgi Al".
  Havalimanı Karşılama Ekibi eklendi.
- **Hizmet Verdiğimiz İller**: 18 il + "listede yok mu, bize yazın".
- **Blog önizleme** (son 4 yazı).

### 3. Yeni sayfalar
- `/blog` ve `/blog/yazi-adresi` — 4 hazır yazı.

## İçerik nereden düzenlenir?
| Ne | Dosya |
|---|---|
| Öne Çıkanlar kartları, iller | `src/data/siteContent.js` |
| Blog yazıları | `src/data/blogPosts.js` (yeni yazı → sitemap'e de ekleyin: `public/sitemap.xml`) |
| Başlık/buton metinleri | `src/locales/*.js` → `sections` |

## Fotoğraflar
Öne Çıkanlar kartlarının 8 fotoğrafı eklendi (1408×768, kırpılmadan tam görünür). Değiştirmek için aynı dosya adıyla üzerine yazın.
- `public/images/featured/` → havalimani-transfer, havalimani-karsilama, sehirler-arasi,
  vip-arac-kiralama, otel-transfer, tur-transfer, saatlik-soforlu, kurumsal (.jpg)
- `public/images/blog/` → vip-transfer-nedir, soforlu-vito-kiralama, havalimani-vip, sehirler-arasi (.jpg)

Fotoğraf yoksa kartlarda/blogda mevcut araç fotoğrafı gösterilir.
Önerilen ölçü: 1200×900 (4:3).

## Dil
Yeni bölüm başlıkları 8 dilde. Hizmet kartı metinleri TR + EN; diğer dillerde İngilizce görünür.
Blog yazıları yalnızca Türkçe. Bir dilde eksik metin olursa artık site çökmez, İngilizcesi gösterilir.

---

# Telegram Rezervasyon Bildirimi (backend değişikliği)

Her yeni rezervasyonda site sahibine Telegram mesajı gider. Ücretsizdir.
Veritabanı değişikliği / migration YOK.

## Kurulum
1. Telegram'da **@BotFather** → `/newbot` → isim ver → verilen **token**'ı kopyala.
2. Yeni botunu Telegram'da aç, **Başlat**'a bas ve bir mesaj yaz (örn. "merhaba").
3. Tarayıcıda şu adresi aç (TOKEN yerine kendi token'ın):
   `https://api.telegram.org/botTOKEN/getUpdates`
   Çıkan yazıda `"chat":{"id":123456789` kısmındaki sayı senin **ChatId**'n.
4. `VipTransferAPI/appsettings.Production.json` içindeki bölümü doldur:
   ```json
   "Telegram": {
     "BotToken": "123456:ABC-....",
     "ChatId": "123456789"
   }
   ```
5. `VipTransferAPI` klasöründe: `dotnet publish -c Release -o ../yayin-api`
6. `yayin-api` içeriğini Plesk'te API klasörüne yükle (önce siteyi/uygulamayı durdur
   veya `app_offline.htm` koy, yükleme bitince kaldır).

Token veya ChatId boş bırakılırsa bildirim gönderilmez, site normal çalışır.
Telegram'a ulaşılamazsa da rezervasyon yine kaydedilir; hata sadece loga yazılır.
Token'ı kimseyle paylaşmayın; sızarsa @BotFather → `/revoke` ile yenileyin.

---

# Rezervasyon Onaylama / Reddetme + WhatsApp Bildirimi (09.10.2026)

## Ne değişti
- Her rezervasyon artık **Onay Bekliyor / Onaylandı / Reddedildi** durumunda.
- Admin paneli → Rezervasyonlar: **Onayla** / **Reddet** butonları, durum sekmeleri ve sayaçlar.
- Onayla'ya basınca durum kaydedilir ve müşterinin numarasına hazır mesajla **WhatsApp** açılır;
  sadece "Gönder"e basmanız yeterli. Reddet'te de nazik bir ret mesajı hazırlanır.
- "Geri Al" ile karar geri alınabilir; "WhatsApp'tan Tekrar Gönder" ile mesaj yeniden açılır.
- Müşterinin rezervasyon sonrası gördüğü mesaj: "Talebiniz onaylandığında WhatsApp üzerinden bilgilendirileceksiniz."
- Telegram bildirimine "Onay bekliyor" satırı eklendi.

## Kurulum sırası
1. **Veritabanı yedeği:** Plesk → Veritabanları → viptransfer → **Dökümü dışarı aktar**.
2. **Backend:** `VipTransferAPI` klasöründe `dotnet publish -c Release -o ../yayin-api`.
   `yayin-api` içindeki **appsettings.Production.json'u silin** (sunucudaki ayar korunsun), kalanını
   api.hdtravel.com.tr'ye yükleyin (app_offline.htm ile).
   Veritabanındaki yeni kolonlar API açılırken **otomatik** eklenir; elle SQL çalıştırmaya gerek yok.
   (İsterseniz `VipTransferAPI/sql/2026-10-09-rezervasyon-onay.sql` ile elle de yapılabilir.)
3. **Frontend:** `npm run build` → `dist` içeriğini hdtravel.com.tr/httpdocs'a yükleyin.

Mevcut (eski) rezervasyonlar "Onay Bekliyor" olarak görünür; panelden onaylayabilir veya silebilirsiniz.

## Ek: "Tamamlandı" durumu
- Onaylanan rezervasyonda **Tamamlandı** butonu: transfer yapıldıktan sonra işaretlenir.
- Yeni sekme ve sayaç: **Tamamlanan**. "Geri Al" ile tekrar "Onaylandı"ya döner.
- Sadece onaylanmış rezervasyonlar tamamlandı yapılabilir. Müşteriye mesaj gönderilmez.
- Veritabanı değişikliği yok (mevcut Status alanı kullanılır).
