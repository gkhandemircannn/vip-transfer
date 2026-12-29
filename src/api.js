export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5158/api";

export const API_URL_ROOT =
  import.meta.env.VITE_API_URL_ROOT || "http://localhost:5158";

// ==========================================
// JWT DESTEKLİ FETCH FONKSİYONU
// ==========================================
// Not: X-TenantId header'ı (istemci tarafından kolayca değiştirilebildiği için)
// kaldırıldı. Firma kimliği artık yalnızca giriş sırasında alınan, doğrulanmış
// JWT'nin içinde taşınıyor.
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("authToken");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token geçersiz/süresi dolmuş: oturumu temizle ki kullanıcı tekrar giriş yapsın.
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tenantId");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "İşlem başarısız oldu.");
  }

  // Yanıt boş değilse JSON'a çevir
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ==========================================
// DOSYA YÜKLEME (örn. araç fotoğrafı)
// ==========================================
// apiFetch'ten ayrı tutuyoruz çünkü dosya yüklerken Content-Type'ı BİZ değil,
// tarayıcı (multipart sınır/boundary ile) belirlemeli — elle "application/json"
// göndermek yüklemeyi bozar.
export async function uploadFile(endpoint, file) {
  const token = localStorage.getItem("authToken");
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Dosya yüklenemedi (HTTP ${response.status}). Backend çalışıyor mu ve yeniden başlatıldı mı kontrol edin.`
    );
  }

  return response.json();
}

// Backend'e yüklenen fotoğraflar "/uploads/..." gibi göreli bir yol olarak
// döner ve backend'in kendi adresinden servis edilir (frontend'in adresinden
// değil) — bu yüzden gösterirken backend kök adresini önüne eklemek gerekir.
export function resolveImageUrl(path) {
  if (!path) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) return `${API_URL_ROOT}${path}`;
  return path; // /images/... gibi frontend'in kendi genel (public) dosyaları
}

export const fallbackHours = Array.from({ length: 24 }, (_, hour) =>
  `${String(hour).padStart(2, "0")}:00`
);

export function getLocationName(location) {
  return (
    location?.name ??
    location?.locationName ??
    location?.Name ??
    "Konum"
  );
}

export function getVehicleName(vehicle) {
  return (
    vehicle?.name ??
    vehicle?.vehicleName ??
    vehicle?.title ??
    vehicle?.Name ??
    "VIP Araç"
  );
}

export function getVehicleCategory(vehicle) {
  return (
    vehicle?.category ??
    vehicle?.type ??
    vehicle?.vehicleType ??
    vehicle?.Category ??
    "VIP Transfer"
  );
}

export function getVehicleSeats(vehicle) {
  return (
    vehicle?.seats ??
    vehicle?.capacity ??
    vehicle?.passengerCapacity ??
    vehicle?.Seats ??
    0
  );
}

export function getVehicleLuggage(vehicle) {
  return (
    vehicle?.luggage ??
    vehicle?.baggage ??
    vehicle?.luggageCapacity ??
    vehicle?.Luggage ??
    0
  );
}

export function getVehicleImage(vehicle) {
  const raw =
    vehicle?.image ??
    vehicle?.imageUrl ??
    vehicle?.photo ??
    vehicle?.photoUrl ??
    vehicle?.Image ??
    vehicle?.ImageUrl ??
    "/images/mercedes-v.jpg";

  return resolveImageUrl(raw);
}

export function getVehicleId(vehicle) {
  return vehicle?.id ?? vehicle?.vehicleId ?? vehicle?.Id;
}

export function getRouteId(route) {
  return route?.id ?? route?.Id;
}

export function getRouteFrom(route) {
  return route?.fromName ?? route?.FromName ?? "";
}

export function getRouteTo(route) {
  return route?.toName ?? route?.ToName ?? "";
}

export function getRoutePrice(route) {
  return route?.price ?? route?.Price ?? 0;
}

export function formatPrice(value) {
  const n = Number(value);
  if (!n) return "";
  return `${n.toLocaleString("tr-TR")} TL`;
}

export function formatStartingPrice(value) {
  const n = Number(value);
  if (!n) return "";
  return `${n.toLocaleString("tr-TR")} TL'den başlayan fiyatlarla`;
}

export function getTourId(tour) {
  return tour?.id ?? tour?.Id;
}

export function getTourName(tour) {
  return tour?.name ?? tour?.Name ?? "Tur";
}

export function getTourDescription(tour) {
  return tour?.description ?? tour?.Description ?? "";
}

export function getTourPrice(tour) {
  return tour?.price ?? tour?.Price ?? "";
}

export function getTourDuration(tour) {
  return tour?.duration ?? tour?.Duration ?? "";
}

export function getTourImage(tour) {
  const raw = tour?.imageUrl ?? tour?.ImageUrl ?? tour?.image ?? "/images/mercedes-v.jpg";
  return resolveImageUrl(raw);
}

export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.locations)) return data.locations;
  if (Array.isArray(data?.vehicles)) return data.vehicles;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}