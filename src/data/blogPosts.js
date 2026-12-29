// ==========================================================
// BLOG YAZILARI
// ==========================================================
// Yeni yazı eklemek için bu diziye bir obje ekleyin (en yeni en üstte).
// - slug: adres satırında görünür (/blog/slug) -> Türkçe karakter ve boşluk kullanmayın
// - image: public/images/blog/ içine koyun; yoksa fallback görünür
// - content: { h: "Ara başlık" } veya { p: "Paragraf" } bloklarından oluşur
// Yazıya fiyat bilgisi eklemeyin.

export const blogPosts = [
  {
    slug: "vip-transfer-nedir",
    date: "2026-09-18",
    image: "/images/blog/vip-transfer-nedir.jpg",
    fallback: "/images/about.jpg",
    title: "VIP Transfer Nedir? Neden Tercih Edilir?",
    excerpt:
      "HD Travel olarak her yolculuğu bir misafirlik deneyimine dönüştürüyor, yolcularımıza ayrıcalık sunuyoruz.",
    content: [
      { p: "VIP transfer, yolcunun belirlediği noktadan alınıp gideceği adrese özel bir araç ve profesyonel bir şoförle, başka yolcularla paylaşım olmadan ulaştırıldığı bir ulaşım hizmetidir. Taksi ya da servis araçlarından farkı; aracın konforu, şoförün deneyimi ve yolculuğun baştan sona planlanmış olmasıdır." },
      { h: "VIP transferi farklı kılan nedir?" },
      { p: "Vito Maybach gibi geniş, sessiz ve donanımlı araçlarda deri koltuklar, ambiyans aydınlatma, geniş bagaj hacmi ve ikramlar standarttır. Şoförlerimiz güzergahı önceden planlar, uçuşunuzu takip eder ve sizi tam zamanında karşılar." },
      { h: "Kimler tercih ediyor?" },
      { p: "İş seyahatindeki yöneticiler, aileler, kalabalık gruplar, yabancı misafirler ve özel günlerinde farklı bir deneyim yaşamak isteyenler VIP transferi en çok tercih eden yolcular arasında. Özellikle ilk kez İstanbul'a gelen misafirler için havalimanında karşılanmak büyük bir rahatlık sağlar." },
      { h: "Neden HD Travel?" },
      { p: "7/24 ulaşılabilir operasyon ekibimiz, bakımlı araç filomuz ve deneyimli şoförlerimizle yolculuğunuzun her aşamasında yanınızdayız. Rezervasyonunuzu web sitemizden birkaç adımda oluşturabilir ya da WhatsApp üzerinden bize hemen ulaşabilirsiniz." },
    ],
  },
  {
    slug: "soforlu-vito-kiralama-kimler-icin-idealdir",
    date: "2026-09-16",
    image: "/images/blog/soforlu-vito-kiralama.jpg",
    fallback: "/images/mercedes-v.jpg",
    title: "Şoförlü Vito Kiralama Hizmeti Kimler İçin İdealdir?",
    excerpt:
      "Şoförlü Vito kiralama hizmetimizle hem konforlu hem prestijli bir seyahatin keyfini çıkarın.",
    content: [
      { p: "Şoförlü Vito kiralama; aracı kendiniz kullanmadan, trafik, park yeri ve yol bulma derdi yaşamadan bir gün ya da birkaç saat boyunca araç ve şoförün emrinizde olmasıdır." },
      { h: "Aileler ve kalabalık gruplar" },
      { p: "Geniş iç hacmi sayesinde Vito, 6-7 kişilik aileler ve arkadaş grupları için idealdir. Bebek koltuğu gibi özel taleplerinizi rezervasyon notuna eklemeniz yeterli." },
      { h: "İş insanları ve kurumsal misafirler" },
      { p: "Toplantılar arasında vakit kaybetmeden hareket etmek, yolda çalışabilmek ve misafirlerinizi prestijli bir araçla ağırlamak isteyen şirketler için saatlik şoförlü kiralama en pratik çözümdür." },
      { h: "Özel günler ve organizasyonlar" },
      { p: "Düğün, nişan, mezuniyet ya da özel kutlamalarda Vito Maybach ile ulaşım, günün şıklığını tamamlar. Tarih ve saat bilgisini önceden paylaşmanız planlamayı kolaylaştırır." },
    ],
  },
  {
    slug: "havalimani-transferinde-neden-vip-hizmet",
    date: "2026-09-14",
    image: "/images/blog/havalimani-vip.jpg",
    fallback: "/images/hero.jpg",
    title: "Havalimanı Transferinde Neden VIP Hizmet Almalısınız?",
    excerpt:
      "Yalnızca bir araç transferi değil; uçuş öncesi ve sonrası konfor sağlayan bir karşılama deneyimi.",
    content: [
      { p: "Uzun bir uçuşun ardından taksi kuyruğunda beklemek ya da bagajlarla toplu taşımaya binmek yolculuğun en yorucu kısmı olabilir. VIP havalimanı transferi bu süreci tamamen ortadan kaldırır." },
      { h: "Havalimanı karşılama ekibi" },
      { p: "Karşılama ekibimiz sizi çıkış kapısında isminizin yazılı olduğu tabelayla bekler, bagajlarınıza yardımcı olur ve aracınıza kadar eşlik eder. Yabancı misafirleriniz için de güvenli ve sorunsuz bir başlangıç sunar." },
      { h: "Uçuş takibi" },
      { p: "Rezervasyon sırasında uçuş numaranızı paylaştığınızda, rötar ya da erken iniş durumlarında şoförünüz karşılama saatini buna göre ayarlar. Böylece ne siz beklersiniz ne de acele etmeniz gerekir." },
      { h: "İstanbul Havalimanı ve Sabiha Gökçen" },
      { p: "İstanbul'un iki büyük havalimanından şehrin her noktasına, otellere ve şehirler arası adreslere transfer sağlıyoruz. Dönüş transferinizi de aynı rezervasyonda planlayabilirsiniz." },
    ],
  },
  {
    slug: "sehirler-arasi-soforlu-arac-kiralama",
    date: "2026-09-12",
    image: "/images/blog/sehirler-arasi.jpg",
    fallback: "/images/mercedes-s.jpg",
    title: "Şehirler Arası Şoförlü Araç Kiralamak Neden Avantajlıdır?",
    excerpt:
      "Şehirler arası VIP yolculuklarınızı konforlu ve güvenli şekilde planlıyoruz.",
    content: [
      { p: "İstanbul'dan Sapanca'ya, Bursa'ya, Kapadokya'ya ya da Ege kıyılarına yapılan yolculuklarda direksiyonda olmamak, yolculuğun kendisini de tatilin bir parçası haline getirir." },
      { h: "Kapıdan kapıya ulaşım" },
      { p: "Otobüs terminali ya da havalimanı aktarması olmadan, bulunduğunuz adresten alınıp doğrudan gideceğiniz adrese bırakılırsınız. Mola yerlerini ve saatleri sizin isteğinize göre planlıyoruz." },
      { h: "Güvenli ve dinlenerek" },
      { p: "Uzun yolu iyi bilen, deneyimli şoförlerimiz sayesinde yorgunluk ve yol stresi olmadan seyahat edersiniz. Siz dinlenir, çalışır ya da manzaranın tadını çıkarırsınız." },
      { h: "Türkiye'nin birçok ilinde hizmet" },
      { p: "Tur ve transfer ihtiyaçlarınızı Türkiye'nin birçok ilinde karşılıyoruz. Gideceğiniz şehir listemizde yoksa bize yazmanız yeterli, sizin için planlayalım." },
    ],
  },
];

export const getPostBySlug = (slug) => blogPosts.find((post) => post.slug === slug);

export const formatPostDate = (date, locale = "tr-TR") => {
  try {
    return new Date(`${date}T00:00:00`).toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return date;
  }
};
