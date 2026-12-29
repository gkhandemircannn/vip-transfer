# VipTransferDb için otomatik yedekleme scripti (SQL Server)
# Kullanım: Windows Görev Zamanlayıcı (Task Scheduler) ile her gece çalıştırın.
#
# Kurulum:
# 1) Aşağıdaki $backupFolder yolunu kendi sunucunuza göre düzenleyin.
#    (Mümkünse C: sürücüsü dışında, ayrı bir disk veya ağ sürücüsü seçin —
#    sunucunun kendisi çökerse yedek de aynı diskte olmasın diye.)
# 2) Bu dosyayı sunucuda bir yere kaydedin, örn: C:\Scripts\yedekle.ps1
# 3) Task Scheduler'da yeni görev oluşturun:
#    - Tetikleyici: Her gün, örn. 03:00
#    - Eylem: powershell.exe -ExecutionPolicy Bypass -File "C:\Scripts\yedekle.ps1"
# 4) İlk seferde elle çalıştırıp "yedek dosyası oluştu mu" kontrol edin.

$serverInstance = ".\SQLEXPRESS"          # appsettings.json'daki ConnectionString ile aynı olmalı
$databaseName   = "VipTransferDb"
$backupFolder   = "D:\VipTransferYedekler" # <-- KENDİ YOLUNUZLA DEĞİŞTİRİN
$keepDays       = 14                       # kaç günlük yedek saklanacak

if (!(Test-Path $backupFolder)) {
    New-Item -ItemType Directory -Path $backupFolder | Out-Null
}

$timestamp  = Get-Date -Format "yyyy-MM-dd_HHmm"
$backupFile = Join-Path $backupFolder "$databaseName`_$timestamp.bak"

$query = "BACKUP DATABASE [$databaseName] TO DISK = N'$backupFile' WITH INIT, COMPRESSION, STATS = 10"

try {
    Invoke-Sqlcmd -ServerInstance $serverInstance -Query $query -QueryTimeout 0
    Write-Output "Yedek alindi: $backupFile"
} catch {
    Write-Error "YEDEKLEME BASARISIZ: $($_.Exception.Message)"
    # İsterseniz buraya bir e-posta/Slack bildirimi ekleyin ki yedekleme
    # başarısız olduğunda haberiniz olsun (sessiz başarısızlık en tehlikelisidir).
    exit 1
}

# Eski yedekleri temizle (disk dolmasın diye)
Get-ChildItem -Path $backupFolder -Filter "*.bak" |
    Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$keepDays) } |
    Remove-Item -Force

Write-Output "Islem tamamlandi."
