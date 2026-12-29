# Operasyon Rehberi — Yedekleme, İzleme, Felaket Kurtarma

Bu doküman kod değil, **işletme sürecinizle** ilgili — satışa çıkmadan önce
bir kez kurup unutabileceğiniz şeyler.

## 1) Otomatik Yedekleme (KRİTİK — bunu atlamayın)

`yedekle.ps1` dosyası bu klasörde hazır. Yapmanız gerekenler:

1. Sunucunuzda `Invoke-Sqlcmd` komutunun çalıştığından emin olun (SQL Server
   PowerShell modülü genelde SQL Server kurulumuyla birlikte gelir; gelmezse
   `Install-Module -Name SqlServer` ile kurun).
2. `yedekle.ps1` içindeki `$backupFolder` yolunu kendi sunucunuza göre
   düzenleyin — **mümkünse ayrı bir diske** yazın (sunucu diski çökerse
   yedek de onunla gitmesin diye).
3. Windows Görev Zamanlayıcı'da her gece (örn. 03:00) çalışacak bir görev
   oluşturup bu scripti bağlayın.
4. **Ayda bir kez gerçekten bir yedeği geri yükleyip test edin.** Yedek
   alınıyor görünüp aslında bozuk/eksik olması, hiç yedek almamaktan farksız
   bir risktir — bunu fark etmenin tek yolu ara sıra gerçekten denemektir.
5. İdeal olarak yedekleri sunucudan farklı bir yere de kopyalayın (örn. bir
   bulut depolama — Google Drive, OneDrive, S3). "3-2-1 kuralı": en az 3 kopya,
   2 farklı ortam, 1 tanesi fiziksel olarak başka yerde.
6. **Araç fotoğrafları da yedeğe dahil edilmeli.** Admin panelinden yüklenen
   araç fotoğrafları `VipTransferAPI/wwwroot/uploads/` klasöründe saklanır —
   bu, veritabanı yedeğinin DIŞINDA, ayrı bir dosya klasörüdür. Yedekleme
   planınıza bu klasörü de eklemezseniz, veritabanı yedekten geri yüklense
   bile fotoğraflar kaybolur.

## 2) Basit İzleme (Uptime Monitoring)

Backend'e artık bir sağlık kontrolü adresi eklendi: `GET /health`
(örn. `https://apiniz.com/health`). Bu adres, veritabanına gerçekten
bağlanabiliyorsa `200 OK`, bağlanamıyorsa `503` döner.

Bunu ücretsiz bir dış servise (örn. UptimeRobot, Better Uptime, Freshping)
bağlayarak, sunucunuz veya veritabanınız çöktüğünde size otomatik e-posta/SMS
gelmesini sağlayabilirsiniz — kullanıcı size şikayet etmeden önce siz haberdar
olursunuz. Kurulumu genelde 5 dakika sürer: servise `/health` adresinizi
verirsiniz, kontrol sıklığını (örn. 5 dakika) seçersiniz.

## 3) Bir şeyler ters giderse — Felaket Kurtarma Planı (özet)

- **Sunucu erişilemez oluyor:** Barındırma sağlayıcınızın panelinden sunucuyu
  yeniden başlatın; devam ederse sağlayıcının destek hattını arayın.
- **Veritabanı bozuldu/silindi:** En son `.bak` dosyasını `yedekle.ps1`'in
  yazdığı klasörden SQL Server Management Studio ile geri yükleyin
  (Restore Database). Ne kadar sık yedek alıyorsanız, en kötü ihtimalle o
  kadar süre kaybedersiniz (günlük yedekte en fazla 1 günlük veri kaybı).
- **Bir firma sistemi aşırı yoruyor:** Şimdilik gözlemleyin; kullanıcı
  sayınız arttıkça kaynak/istek limitleri eklemek gerekebilir (bu, ayrı bir
  geliştirme konusu).

## 4) Satışa çıkmadan önce son kontrol listesi

- [ ] `yedekle.ps1` kuruldu ve bir kez test edildi
- [ ] `/health` bir uptime servisine bağlandı
- [ ] `appsettings.json`'daki `Jwt:Key` production'da değiştirildi
       (bu repodaki anahtar sadece geliştirme içindir)
- [ ] Varsayılan `admin@firma.com` / `123456` şifresi değiştirildi
- [ ] `operasyon/Hizmet-Sozlesmesi-Taslagi.md` ve `operasyon/Gizlilik-ve-KVKK-Taslagi.md`
       bir avukat/mali müşavir tarafından gözden geçirildi (bu dosyalar taslaktır,
       hukuki tavsiye değildir)
