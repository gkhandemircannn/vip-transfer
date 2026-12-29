import { defaultTurkeyLocations } from "./turkeyLocations";

// Backend'e ulaşılamazsa (veya firma henüz konum eklememişse) müşteri formunda
// gösterilecek yedek liste: havalimanları, İstanbul'un 39 ilçesi, popüler
// noktalar, turistik yerler ve 81 il. id: null -> fiyat sorgusu yapılmaz.
export const fallbackLocations = defaultTurkeyLocations.map((loc) => ({
  id: null,
  name: loc.name,
  type: loc.type,
  isActive: true,
}));

export const fallbackVehicles = [
  {
    id: 1,
    name: "Mercedes-Benz E-Class",
    category: "Business Sedan",
    seats: 3,
    luggage: 2,
    image: "/images/mercedes-e.jpg",
    isActive: true,
  },
  {
    id: 2,
    name: "Mercedes-Benz V-Class",
    category: "VIP Van",
    seats: 6,
    luggage: 6,
    image: "/images/mercedes-v.jpg",
    isActive: true,
  },
  {
    id: 3,
    name: "Mercedes-Benz S-Class",
    category: "Executive Sedan",
    seats: 3,
    luggage: 2,
    image: "/images/mercedes-s.jpg",
    isActive: true,
  },
];

export const hourlyDurations = ["4 Saat", "6 Saat", "8 Saat", "10 Saat", "12 Saat"];

export const WHATSAPP_NUMBER = "905326261460";

// "Hemen Ara" butonu ve iletişim alanlarında kullanılan telefon
export const PHONE_NUMBER = "+905326261460";
export const PHONE_DISPLAY = "+90 532 626 14 60";

export const services = [
  {
    icon: "bi-shield-check",
    title: "Güvenli & Profesyonel",
    description:
      "Deneyimli sürücüler, bakımlı araçlar ve planlı operasyonla güven veren yolculuk.",
  },
  {
    icon: "bi-clock-history",
    title: "Zamanında Hizmet",
    description:
      "Uçuş saatleri ve rota koşullarına göre organize edilen dakik transfer deneyimi.",
  },
  {
    icon: "bi-car-front",
    title: "Premium Araçlar",
    description:
      "Konfor, temizlik ve sessiz yolculuk için seçilmiş modern VIP araç filosu.",
  },
  {
    icon: "bi-headset",
    title: "7/24 Destek",
    description:
      "Rezervasyon öncesi ve yolculuk sırasında hızlı iletişim ve operasyon desteği.",
  },
];
