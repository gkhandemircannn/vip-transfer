// ==========================================================
// ANA SAYFA İÇERİKLERİ: Öne Çıkanlar, Hizmet Verilen İller
// ==========================================================
// Metinler { tr, en } şeklinde. Başka bir dilde metin yoksa İngilizce,
// o da yoksa Türkçe gösterilir (bkz. pickText). Yeni dil eklemek için
// ilgili objeye örn. de: "..." yazmanız yeterli.
//
// FOTOĞRAFLAR: public/images/featured/ ve public/images/blog/ klasörlerine aşağıdaki dosya adlarıyla koyun.
// Dosya yoksa "fallback" görseli gösterilir.

export const pickText = (value, language) => {
  if (value == null || typeof value === "string") return value ?? "";
  return value[language] ?? value.en ?? value.tr ?? "";
};

// ---------------- ÖNE ÇIKANLAR (Hizmetlerimiz) ----------------
export const featuredServices = [
  {
    id: "havalimani-transfer",
    image: "/images/featured/havalimani-transfer.jpg",
    fallback: "/images/mercedes-v.jpg",
    title: { tr: "Havalimanı Transferi", en: "Airport Transfer" },
    description: {
      tr: "İstanbul Havalimanı ve Sabiha Gökçen'den otelinize ya da adresinize dakik ve konforlu transfer.",
      en: "Punctual, comfortable transfers from Istanbul Airport and Sabiha Gokcen to your hotel or address.",
    },
  },
  {
    id: "havalimani-karsilama",
    image: "/images/featured/havalimani-karsilama.jpg",
    fallback: "/images/hero.jpg",
    title: { tr: "Havalimanı Karşılama Ekibi", en: "Airport Meet & Greet Team" },
    description: {
      tr: "İsim tabelalı karşılama, bagaj desteği ve sizi aracınıza kadar eşlik eden profesyonel ekip.",
      en: "Name-sign welcome, luggage assistance and a professional team escorting you to your vehicle.",
    },
  },
  {
    id: "sehirler-arasi",
    image: "/images/featured/sehirler-arasi.jpg",
    fallback: "/images/mercedes-e.jpg",
    title: { tr: "Şehirler Arası Şoförlü Araç Kiralama", en: "Intercity Chauffeured Car Hire" },
    description: {
      tr: "Uzun yollar yorucu olabilir; HD Travel ile her kilometre konforlu ve güvenli geçer.",
      en: "Long journeys can be tiring; with HD Travel every kilometre is comfortable and safe.",
    },
  },
  {
    id: "vip-arac-kiralama",
    image: "/images/featured/vip-arac-kiralama.jpg",
    fallback: "/images/about.jpg",
    title: { tr: "VIP Araç Kiralama", en: "VIP Vehicle Hire" },
    description: {
      tr: "Vito Maybach konforunu deneyimli şoförlerimizle dilediğiniz güzergahta yaşayın.",
      en: "Enjoy Vito Maybach comfort on any route with our experienced chauffeurs.",
    },
  },
  {
    id: "otel-transfer",
    image: "/images/featured/otel-transfer.jpg",
    fallback: "/images/mercedes-s.jpg",
    title: { tr: "VIP Otel Transfer", en: "VIP Hotel Transfer" },
    description: {
      tr: "Oteliniz ile havalimanı, toplantı ve etkinlik noktalarınız arasında ayrıcalıklı ulaşım.",
      en: "Premium rides between your hotel, the airport, meetings and events.",
    },
  },
  {
    id: "tur-transfer",
    image: "/images/featured/tur-transfer.jpg",
    fallback: "/images/mercedes-v.jpg",
    title: { tr: "Tur ve Gezi Transferi", en: "Tour & Excursion Transfer" },
    description: {
      tr: "Kapadokya'dan Sapanca'ya, şehir turlarından günübirlik gezilere özel araçla keşfedin.",
      en: "From Cappadocia to Sapanca, city tours to day trips — explore in a private vehicle.",
    },
  },
  {
    id: "saatlik-soforlu",
    image: "/images/featured/saatlik-soforlu.jpg",
    fallback: "/images/mercedes-e.jpg",
    title: { tr: "Saatlik Şoförlü Kiralama", en: "Hourly Chauffeur Service" },
    description: {
      tr: "Toplantı, alışveriş ya da şehir içi programlarınız için araç ve şoför saatlerce emrinizde.",
      en: "A vehicle and chauffeur at your disposal for meetings, shopping or city plans.",
    },
  },
  {
    id: "kurumsal",
    image: "/images/featured/kurumsal.jpg",
    fallback: "/images/hero.jpg",
    title: { tr: "Kurumsal ve Organizasyon Transferi", en: "Corporate & Event Transfer" },
    description: {
      tr: "Düğün, kongre, fuar ve iş seyahatlerinde misafir ve grup transferleri.",
      en: "Guest and group transfers for weddings, congresses, fairs and business trips.",
    },
  },
];

// ---------------- HİZMET VERDİĞİMİZ İLLER ----------------
export const serviceCities = [
  { name: "İstanbul", note: "Havalimanları · Şehir içi" },
  { name: "Ankara", note: "Esenboğa · Şehir içi" },
  { name: "İzmir", note: "Adnan Menderes · Çeşme" },
  { name: "Antalya", note: "Belek · Kemer · Side" },
  { name: "Muğla", note: "Bodrum · Fethiye · Marmaris" },
  { name: "Nevşehir", note: "Kapadokya" },
  { name: "Bursa", note: "Uludağ" },
  { name: "Sakarya", note: "Sapanca · Maşukiye" },
  { name: "Kocaeli", note: "Kartepe" },
  { name: "Bolu", note: "Abant · Gölcük" },
  { name: "Trabzon", note: "Uzungöl" },
  { name: "Denizli", note: "Pamukkale" },
  { name: "Aydın", note: "Kuşadası · Didim" },
  { name: "Çanakkale", note: "Truva · Assos" },
  { name: "Edirne", note: "Şehir turu" },
  { name: "Tekirdağ", note: "Şarköy" },
  { name: "Eskişehir", note: "Şehir turu" },
  { name: "Konya", note: "Mevlana" },
];
