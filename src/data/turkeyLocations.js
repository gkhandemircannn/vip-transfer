// ==========================================
// TÜRKİYE KONUM LİSTESİ
// ==========================================
// Tek kaynak burası: hem müşteri formundaki "Nereden / Nereye" arama kutusu
// (backend'e ulaşılamazsa yedek liste olarak) hem de firma panelindeki
// "Hazır Konumları Yükle" butonu bu listeyi kullanır.
// Tip (type) değerleri panelde gruplama için kullanılır.

export const LOCATION_TYPES = {
  AIRPORT: "Havalimanı",
  ISTANBUL: "İstanbul İlçe",
  POPULAR: "İstanbul Popüler",
  TOURIST: "Turistik",
  CITY: "İl",
};

const airports = [
  "İstanbul Havalimanı (IST)",
  "Sabiha Gökçen Havalimanı (SAW)",
  "Ankara Esenboğa Havalimanı (ESB)",
  "İzmir Adnan Menderes Havalimanı (ADB)",
  "Antalya Havalimanı (AYT)",
  "Dalaman Havalimanı (DLM)",
  "Bodrum Milas Havalimanı (BJV)",
  "Kapadokya Nevşehir Havalimanı (NAV)",
  "Kayseri Erkilet Havalimanı (ASR)",
  "Trabzon Havalimanı (TZX)",
  "Bursa Yenişehir Havalimanı (YEI)",
  "Kocaeli Cengiz Topel Havalimanı (KCO)",
];

const istanbulDistricts = [
  "Adalar", "Arnavutköy", "Ataşehir", "Avcılar", "Bağcılar", "Bahçelievler",
  "Bakırköy", "Başakşehir", "Bayrampaşa", "Beşiktaş", "Beykoz", "Beylikdüzü",
  "Beyoğlu", "Büyükçekmece", "Çatalca", "Çekmeköy", "Esenler", "Esenyurt",
  "Eyüpsultan", "Fatih", "Gaziosmanpaşa", "Güngören", "Kadıköy", "Kağıthane",
  "Kartal", "Küçükçekmece", "Maltepe", "Pendik", "Sancaktepe", "Sarıyer",
  "Silivri", "Sultanbeyli", "Sultangazi", "Şile", "Şişli", "Tuzla",
  "Ümraniye", "Üsküdar", "Zeytinburnu",
];

const istanbulPopular = [
  "Taksim", "Sultanahmet", "Karaköy", "Galata", "Nişantaşı", "Levent",
  "Maslak", "Ortaköy", "Bebek", "Etiler", "Kapalıçarşı", "Eminönü",
  "Ağva", "Polonezköy", "Kilyos", "Büyükada",
];

const touristic = [
  "Sapanca", "Maşukiye", "Kartepe", "Uludağ", "Kapadokya (Göreme)", "Ürgüp",
  "Uçhisar", "Avanos", "Pamukkale", "Efes (Selçuk)", "Kuşadası", "Çeşme",
  "Alaçatı", "Bodrum", "Marmaris", "Fethiye", "Ölüdeniz", "Kaş", "Kemer",
  "Side", "Belek", "Alanya", "Abant Gölü", "Yedigöller", "Kartalkaya",
  "Safranbolu", "Amasra", "Uzungöl", "Ayder Yaylası", "Ayvalık", "Cunda Adası",
  "Assos", "Bozcaada", "Gökçeada", "Truva Antik Kenti", "Cumalıkızık",
  "Erciyes Kayak Merkezi", "Palandöken", "Nemrut Dağı", "Göbeklitepe",
];

const provinces = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasya", "Ankara",
  "Antalya", "Ardahan", "Artvin", "Aydın", "Balıkesir", "Bartın", "Batman",
  "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa",
  "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Düzce", "Edirne",
  "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun",
  "Gümüşhane", "Hakkari", "Hatay", "Iğdır", "Isparta", "İstanbul", "İzmir",
  "Kahramanmaraş", "Karabük", "Karaman", "Kars", "Kastamonu", "Kayseri",
  "Kilis", "Kırıkkale", "Kırklareli", "Kırşehir", "Kocaeli", "Konya",
  "Kütahya", "Malatya", "Manisa", "Mardin", "Mersin", "Muğla", "Muş",
  "Nevşehir", "Niğde", "Ordu", "Osmaniye", "Rize", "Sakarya", "Samsun",
  "Şanlıurfa", "Siirt", "Sinop", "Şırnak", "Sivas", "Tekirdağ", "Tokat",
  "Trabzon", "Tunceli", "Uşak", "Van", "Yalova", "Yozgat", "Zonguldak",
];

const toItems = (names, type) => names.map((name) => ({ name, type }));

// Sıralama = müşteri listesinde görünecek grup sırası
export const defaultTurkeyLocations = [
  ...toItems(airports, LOCATION_TYPES.AIRPORT),
  ...toItems(istanbulDistricts, LOCATION_TYPES.ISTANBUL),
  ...toItems(istanbulPopular, LOCATION_TYPES.POPULAR),
  ...toItems(touristic, LOCATION_TYPES.TOURIST),
  ...toItems(provinces, LOCATION_TYPES.CITY),
];

// ==========================================
// ARAMA / GRUPLAMA YARDIMCILARI
// ==========================================

// "sisli" yazınca "Şişli", "istanbul" yazınca "İstanbul" bulunsun diye
// Türkçe karakterleri sadeleştirip küçük harfe çeviriyoruz.
export function normalizeText(value) {
  return String(value ?? "")
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Backend'de eskiden girilmiş farklı tip yazımlarını da (airport, district,
// Şehir, Otel...) aynı gruplara topluyoruz.
export function getLocationGroup(type) {
  const t = normalizeText(type);
  if (!t) return "other";
  if (t.includes("havaliman") || t.includes("airport")) return "airport";
  if (t.includes("populer") || t.includes("popular")) return "popular";
  if (t.includes("ilce") || t.includes("district")) return "istanbul";
  if (t.includes("turist") || t.includes("tourist")) return "tourist";
  if (t === "il" || t.includes("sehir") || t.includes("city") || t.includes("province")) return "city";
  if (t.includes("otel") || t.includes("hotel")) return "hotel";
  return "other";
}

export const LOCATION_GROUP_ORDER = ["airport", "istanbul", "popular", "tourist", "hotel", "city", "other"];

export const LOCATION_GROUP_ICONS = {
  airport: "bi-airplane-fill",
  istanbul: "bi-buildings-fill",
  popular: "bi-star-fill",
  tourist: "bi-camera-fill",
  hotel: "bi-building-fill",
  city: "bi-geo-alt-fill",
  other: "bi-pin-map-fill",
};
