import { useEffect, useMemo, useState, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { fallbackLocations, fallbackVehicles, hourlyDurations, PHONE_NUMBER, PHONE_DISPLAY } from "../data/siteData";
import { getLocationGroup, normalizeText } from "../data/turkeyLocations";
import LocationSearchField from "./LocationSearchField";
import {
  apiFetch,
  fallbackHours,
  getLocationName,
  getTourDescription,
  getTourDuration,
  getTourImage,
  getTourName,
  getVehicleCategory,
  getVehicleId,
  getVehicleImage,
  getVehicleLuggage,
  getVehicleName,
  getVehicleSeats,
  unwrapList,
} from "../api";
import { WHATSAPP_NUMBER } from "../data/siteData";

import "./BookingSearch.css";

function BookingSearch({ desiredVehicleId } = {}) {
  const { t } = useLanguage();
  const dateLocale = t.dateLocale || "tr-TR";

  // "Transfer" / "Saatlik Kirala" / "Turlar" sekmeleri. Transfer ve Saatlik Kirala
  // aynı arama/araç seçim/rezervasyon akışını paylaşır; Turlar tamamen ayrı bir içerik.
  const [activeTab, setActiveTab] = useState("transfer");
  const [tours, setTours] = useState([]);
  const [toursLoading, setToursLoading] = useState(false);

  const switchTab = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    // Sekme değişince yarım kalmış bir arama/rezervasyon akışı varsa temizle.
    setSearched(false);
    setShowVehicles(false);
    setSelectedVehicle(null);
    setShowBookingForm(false);
    setReservationComplete(false);
    setFormError("");
    setTime("");
  };

  const [from, setFrom] = useState("");
  const [fromLocationId, setFromLocationId] = useState(null);
  const [to, setTo] = useState("");
  const [toLocationId, setToLocationId] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  // Araç aramasında tüm araçlar listelensin diye filtre 1 yolcuyla yapılır;
  // müşteri gerçek yolcu ve bagaj sayısını son adımda +/- ile seçer.
  const passengers = 1;
  const [passengerCount, setPassengerCount] = useState(1);
  const [luggageCount, setLuggageCount] = useState(1);

  const [locations, setLocations] = useState(fallbackLocations);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [allVehicles, setAllVehicles] = useState(fallbackVehicles);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);
  const [times, setTimes] = useState(fallbackHours);

  // Özel açılır liste state'leri
  const [isOpenFrom, setIsOpenFrom] = useState(false);
  const [isOpenTo, setIsOpenTo] = useState(false);
  const [isOpenTime, setIsOpenTime] = useState(false);
  const [isOpenCalendar, setIsOpenCalendar] = useState(false);
  const dropdownRef = useRef(null);

  // Özel takvim için ay/yıl state'leri
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [searched, setSearched] = useState(false);
  const [showVehicles, setShowVehicles] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [reservationComplete, setReservationComplete] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  // Uçuş bilgileri (havalimanı karşılama/bırakma için). Havalimanı seçiliyse
  // panel otomatik açık gelir; değilse "Uçuş bilgisi ekle" ile açılabilir.
  const [flightNumber, setFlightNumber] = useState("");
  const [airline, setAirline] = useState("");
  const [flightTime, setFlightTime] = useState("");
  const [flightPanelOpen, setFlightPanelOpen] = useState(null); // null = otomatik

  // ÖNEMLİ: Date.toISOString() tarihi UTC'ye çevirir; Türkiye (UTC+3) gibi
  // ileri saat dilimlerinde bu, gece yarısına yakın seçimlerde bir gün GERİYE
  // kaymaya sebep olur (14'ü seçilince 13'ün kaydedilmesi gibi). Bunun yerine
  // tarihi olduğu gibi (yerel/local) biçimlendiriyoruz.
  const toLocalDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayStr = toLocalDateString(new Date());

  // Saatleri filtreleme (Bugün seçildiyse geçmiş saatleri ele)
  const availableTimes = useMemo(() => {
    if (date !== todayStr) return times;
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    return times.filter((slot) => {
      const [h, m] = slot.split(":").map(Number);
      if (isNaN(h) || isNaN(m)) return true;
      const slotTimeInMinutes = h * 60 + m;
      return slotTimeInMinutes > currentTimeInMinutes;
    });
  }, [times, date, todayStr]);

  // Sayfa dışına tıklandığında açık olan menüleri kapat
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpenFrom(false);
        setIsOpenTo(false);
        setIsOpenTime(false);
        setIsOpenCalendar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredVehicles = useMemo(
    () => allVehicles.filter((vehicle) => getVehicleSeats(vehicle) >= passengers),
    [allVehicles, passengers]
  );

  // "Ara" butonuna basıldığında GERÇEKTEN müsait olan araçlar (yalnızca koltuk
  // sayısına göre değil, o tarih/saatte dolu olup olmadığına göre de).
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Sistemde gerçekten tanımlı (admin panelinden eklenmiş) aktif saat kaydı var mı?
  // Yoksa (henüz hiç saat eklenmemişse) tarihe göre filtreleme yaparken yanlışlıkla
  // "hiç saat yok" göstermek yerine varsayılan saatlerde kalmalıyız.
  const hasRealTimeSlots = useRef(false);

  useEffect(() => {
    const load = async () => {
      setLocationsLoading(true);
      setVehiclesLoading(true);
      setToursLoading(true);

      try {
        const [locationData, vehicleData, timeData, tourData] = await Promise.all([
          apiFetch('/locations').catch(() => []),
          apiFetch('/vehicles/active').catch(() => []),
          apiFetch('/transfertimes/active').catch(() => []),
          apiFetch('/tours/active').catch(() => []),
        ]);

        setTours(unwrapList(tourData));
        setToursLoading(false);

        const validLocations = unwrapList(locationData).filter(
          (location) => location.isActive === true || location.IsActive === true
        );
        if (validLocations.length) setLocations(validLocations);

        // Ana sayfadaki "Popüler Rotalar" kartından tıklanarak gelindiyse, seçilen
        // güzergahı doldur ve konum id'lerini de (fiyat gösterebilmek için) eşleştir.
        try {
          const raw = sessionStorage.getItem("prefillRoute");
          if (raw) {
            const parsed = JSON.parse(raw);
            const list = validLocations.length ? validLocations : fallbackLocations;
            if (parsed?.from) {
              setFrom(parsed.from);
              const fromMatch = list.find((loc) => getLocationName(loc) === parsed.from);
              if (fromMatch) setFromLocationId(fromMatch.id ?? fromMatch.Id);
            }
            if (parsed?.to) {
              setTo(parsed.to);
              const toMatch = list.find((loc) => getLocationName(loc) === parsed.to);
              if (toMatch) setToLocationId(toMatch.id ?? toMatch.Id);
            }
            sessionStorage.removeItem("prefillRoute");
          }
        } catch {
          // yoksay
        }

        const validVehicles = unwrapList(vehicleData);
        if (validVehicles.length) setAllVehicles(validVehicles);

        const validTimes = unwrapList(timeData)
          .map((item) => item.time || item.Time || item)
          .filter(Boolean);
        hasRealTimeSlots.current = validTimes.length > 0;
        setTimes(validTimes.length ? validTimes : fallbackHours);

      } catch {
        setLocations(fallbackLocations);
        setAllVehicles(fallbackVehicles);
        setTimes(fallbackHours);
      } finally {
        setLocationsLoading(false);
        setVehiclesLoading(false);
        setToursLoading(false);
      }
    };

    load();
  }, []);

  // Tarih seçildiğinde/değiştiğinde, o tarihte HERHANGİ bir araç için dolu olan
  // saatleri sunucudan tekrar çekip listeden çıkarıyoruz.
  const refreshTimesForDate = async (targetDate) => {
    if (!targetDate) return;
    try {
      const timeData = await apiFetch(`/transfertimes/active?date=${targetDate}`);
      const validTimes = unwrapList(timeData)
        .map((item) => item.time || item.Time || item)
        .filter(Boolean);

      // hasRealTimeSlots.current false ise (sistemde hiç tanımlı saat yoksa) mevcut
      // varsayılan (fallbackHours) listeye hiç dokunmuyoruz — yanlışlıkla "hiç saat
      // yok" gösterilmesin diye. Gerçek saatler tanımlıysa, bu tarih için dönen liste
      // (boş olsa bile — hepsi doluysa haklı olarak boştur) doğrudan uygulanır.
      if (!hasRealTimeSlots.current) return;

      setTimes(validTimes);
      // Daha önce seçilmiş saat bu tarihte artık müsait değilse seçimi temizle.
      setTime((current) => (current && !validTimes.includes(current) ? "" : current));
    } catch {
      // Sunucuya ulaşılamazsa mevcut (varsayılan) saat listesini olduğu gibi bırak.
    }
  };

  useEffect(() => {
    refreshTimesForDate(date);
  }, [date]);

  const swapLocations = () => {
    setFrom(to);
    setTo(from);
    setFromLocationId(toLocationId);
    setToLocationId(fromLocationId);
  };

  // Özel Takvim Hesaplamaları
  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0: Pazar
    // Pazartesi ile başlatmak için:
    const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    const totalDays = new Date(year, month + 1, 0).getDate();

    const daysArray = [];
    // Boşluklar (önceki aydan kalan günler)
    for (let i = 0; i < adjustedFirstDay; i++) {
      daysArray.push(null);
    }
    // Ayın günleri
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(year, month, i);
      daysArray.push(d);
    }
    return daysArray;
  }, [currentMonth]);

  // Ay ve gün adları seçili dile göre tarayıcının kendi (Intl) çevirisinden gelir
  const monthLabel = useMemo(
    () => currentMonth.toLocaleDateString(dateLocale, { month: "long", year: "numeric" }),
    [currentMonth, dateLocale]
  );

  const weekdayLabels = useMemo(() => {
    const monday = new Date(2024, 0, 1); // 1 Ocak 2024 Pazartesi
    return Array.from({ length: 7 }, (_, i) =>
      new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
        .toLocaleDateString(dateLocale, { weekday: "short" })
    );
  }, [dateLocale]);

  // Seçilen noktalardan biri havalimanı mı? (uçuş paneli otomatik açılsın diye)
  const involvesAirport = useMemo(
    () =>
      [from, to].some((name) => {
        if (!name) return false;
        const loc = locations.find((l) => getLocationName(l) === name);
        if (loc && getLocationGroup(loc.type ?? loc.Type) === "airport") return true;
        const n = normalizeText(name);
        return n.includes("havaliman") || n.includes("airport");
      }),
    [from, to, locations]
  );
  const showFlightFields = flightPanelOpen ?? involvesAirport;

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleSearch = async () => {
    if (!from || !to) {
      setFormError(t.booking.requiredLocation);
      return;
    }

    if (from === to && activeTab !== "hourly") {
      setFormError(t.booking.sameLocation);
      return;
    }

    if (!date || !time) {
      setFormError(t.booking.requiredDate);
      return;
    }

    setFormError("");
    setSearched(true);
    setShowVehicles(true);
    setSelectedVehicle(null);
    setShowBookingForm(false);
    setReservationComplete(false);
    setSearching(true);

    let realAvailable = [];
    try {
      const data = await apiFetch(
        `/vehicles/available?date=${date}&time=${encodeURIComponent(time)}&passengers=${passengers}`
      );
      realAvailable = unwrapList(data);
    } catch {
      // Uç noktaya ulaşılamazsa (örn. backend geçici kapalı), en azından koltuk
      // sayısına göre filtrelenmiş listeyi göstermeye devam et.
      realAvailable = filteredVehicles;
    } finally {
      setSearching(false);
    }

    if (realAvailable.length === 0) {
      // Seçilen saat, arama anındaki bir yarış durumu (aynı anda başka bir
      // müşterinin son aracı da kapması) yüzünden tam dolmuş olabilir.
      // Net bir mesaj gösterip bu saati listeden düşürüyoruz.
      alert(t.booking.timeFull);
      setShowVehicles(false);
      setTime("");
      await refreshTimesForDate(date);
      return;
    }

    setSearchResults(realAvailable);

    // Kullanıcı bir araç kartındaki "Rezervasyon Yap" ile buraya geldiyse,
    // arama sonuçlarında o araç varsa ekstra bir tıklamaya gerek kalmadan
    // otomatik olarak seçili hale getiriyoruz.
    const preselected = desiredVehicleId
      ? realAvailable.find((v) => getVehicleId(v) === desiredVehicleId)
      : null;

    if (preselected) {
      handleVehicleSelect(preselected);
      return;
    }

    setTimeout(() => {
      document.getElementById("vehicles-result")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  };

  const handleVehicleSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
    // Seçilen aracın kapasitesini aşan değerler varsa sınıra çek
    const seatMax = Number(getVehicleSeats(vehicle)) || 20;
    const luggageMax = Number(getVehicleLuggage(vehicle)) || 20;
    setPassengerCount((n) => Math.min(Math.max(n, 1), seatMax));
    setLuggageCount((n) => Math.min(Math.max(n, 0), luggageMax));
    setShowVehicles(false);
    setShowBookingForm(true);
    setFormError("");

    setTimeout(() => {
      document.getElementById("booking-form")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
  };

  const handleReservation = async (e) => {
    e.preventDefault();

    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError(t.booking.customerError);
      return;
    }

    if (!selectedVehicle) {
      setFormError(t.booking.selectVehicleError);
      return;
    }

    const notePrefix =
      (activeTab === "hourly" ? `[Saatlik Kiralama - Süre: ${time}] ` : "") +
      `[Bagaj: ${luggageCount}] `;
    const reservationData = {
      from,
      to,
      date,
      time,
      passengers: passengerCount,
      vehicleId: getVehicleId(selectedVehicle),
      vehicleName: getVehicleName(selectedVehicle),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || null,
      customerNote: (notePrefix + customerNote.trim()).trim() || null,
      flightNumber: showFlightFields ? flightNumber.trim().toUpperCase() || null : null,
      airline: showFlightFields ? airline.trim() || null : null,
      flightTime: showFlightFields ? flightTime || null : null,
    };

    try {
      setSubmitting(true);
      
      await apiFetch('/reservations', {
        method: "POST",
        body: JSON.stringify(reservationData),
      });

      setReservationComplete(true);
      setShowBookingForm(false);
      setFormError("");
      refreshTimesForDate(date);

      setTimeout(() => {
        document.getElementById("reservation-success")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 80);
    } catch (err) {
      setFormError(err.message || t.booking.reservationError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-wrapper" ref={dropdownRef}>
      <div className="booking-card">
        <div className="booking-top">
          <div>
            <span>{t.booking.badge}</span>
            <h2>{t.booking.title}</h2>
          </div>
          <i className="bi bi-car-front-fill"></i>
        </div>

        <div className="booking-tabs">
          <button
            type="button"
            className={`booking-tab ${activeTab === "transfer" ? "active" : ""}`}
            onClick={() => switchTab("transfer")}
          >
            <i className="bi bi-arrow-left-right"></i>
            {t.booking.tabTransfer}
          </button>
          <button
            type="button"
            className={`booking-tab ${activeTab === "hourly" ? "active" : ""}`}
            onClick={() => switchTab("hourly")}
          >
            <i className="bi bi-clock"></i>
            {t.booking.tabHourly}
          </button>
          <button
            type="button"
            className={`booking-tab ${activeTab === "tours" ? "active" : ""}`}
            onClick={() => switchTab("tours")}
          >
            <i className="bi bi-geo-alt"></i>
            {t.booking.tabTours}
          </button>
        </div>

        {formError && !searched && activeTab !== "tours" && <div className="form-error">{formError}</div>}

        {activeTab !== "tours" && (
        <>
        <div className="isp-fields">
          {/* NEREDEN - YAZILABİLİR ARAMA KUTUSU */}
          <LocationSearchField
            label={activeTab === "hourly" ? t.booking.hourlyFrom : t.booking.from}
            value={from}
            placeholder={locationsLoading ? "..." : activeTab === "hourly" ? t.booking.hourlyPlaceholder : t.booking.pickup}
            locations={locations}
            disabledName={activeTab !== "hourly" ? to : null}
            isOpen={isOpenFrom}
            onOpenChange={(open) => {
              setIsOpenFrom(open);
              if (open) { setIsOpenTo(false); setIsOpenTime(false); setIsOpenCalendar(false); }
            }}
            onSelect={(name, id) => { setFrom(name); setFromLocationId(id); }}
            onClear={() => { setFrom(""); setFromLocationId(null); }}
          />

          <button type="button" className="isp-swap" onClick={swapLocations} aria-label="Swap">
            <i className="bi bi-arrow-left-right"></i>
          </button>

          {/* NEREYE - YAZILABİLİR ARAMA KUTUSU */}
          <LocationSearchField
            label={activeTab === "hourly" ? t.booking.hourlyTo : t.booking.to}
            value={to}
            placeholder={activeTab === "hourly" ? t.booking.hourlyPlaceholder : t.booking.destination}
            locations={locations}
            disabledName={activeTab !== "hourly" ? from : null}
            isOpen={isOpenTo}
            onOpenChange={(open) => {
              setIsOpenTo(open);
              if (open) { setIsOpenFrom(false); setIsOpenTime(false); setIsOpenCalendar(false); }
            }}
            onSelect={(name, id) => { setTo(name); setToLocationId(id); }}
            onClear={() => { setTo(""); setToLocationId(null); }}
          />

          {/* TARİH & SAAT - ÖZEL AÇILIR TAKVİM & SAAT */}
          <div className="isp-field isp-field-datetime">
            <span className="isp-field-label">
              {activeTab === "hourly" ? <>{t.booking.date} &amp; {t.booking.duration}</> : <>{t.booking.date} &amp; {t.booking.time}</>}
            </span>
            <div className="isp-datetime-inputs">
              
              {/* Özel Takvim Tetikleyicisi */}
              <div className="custom-date-wrapper" onClick={() => { setIsOpenCalendar(!isOpenCalendar); setIsOpenFrom(false); setIsOpenTo(false); setIsOpenTime(false); }}>
                <i className="bi bi-calendar-event"></i>
                <span className={!date ? "placeholder" : ""}>
                  {date ? new Date(`${date}T00:00:00`).toLocaleDateString(dateLocale) : t.booking.selectDate}
                </span>

                {isOpenCalendar && (
                  <div className="custom-calendar-dropdown" onClick={(e) => e.stopPropagation()}>
                    <div className="calendar-header">
                      <button type="button" onClick={handlePrevMonth}><i className="bi bi-chevron-left"></i></button>
                      <span>{monthLabel}</span>
                      <button type="button" onClick={handleNextMonth}><i className="bi bi-chevron-right"></i></button>
                    </div>

                    <div className="calendar-weekdays">
                      {weekdayLabels.map((label, i) => <span key={i}>{label}</span>)}
                    </div>

                    <div className="calendar-grid">
                      {daysInMonth.map((d, index) => {
                        if (!d) return <div key={`empty-${index}`} className="calendar-day empty"></div>;
                        
                        const dString = toLocalDateString(d);
                        const isPast = dString < todayStr;
                        const isSelected = dString === date;

                        return (
                          <div
                            key={dString}
                            className={`calendar-day ${isPast ? "disabled" : ""} ${isSelected ? "selected" : ""}`}
                            onClick={() => {
                              if (isPast) return;
                              setDate(dString);
                              setTime("");
                              setIsOpenCalendar(false);
                            }}
                          >
                            {d.getDate()}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <span className="isp-datetime-divider"></span>

              {/* Özel Saat Dropdown */}
              <div className="isp-field custom-select-wrapper" style={{ flex: 1, margin: 0, padding: 0, border: 'none', background: 'transparent' }}>
                <div 
                  className="custom-select-trigger" 
                  onClick={() => { setIsOpenTime(!isOpenTime); setIsOpenFrom(false); setIsOpenTo(false); setIsOpenCalendar(false); }}
                >
                  <i className="bi bi-clock"></i>
                  <span className={!time ? "placeholder" : ""}>
                    {time
                      ? activeTab === "hourly"
                        ? `${parseInt(time, 10)} ${t.booking.hours}`
                        : time
                      : activeTab === "hourly"
                        ? t.booking.durationLabel
                        : t.booking.time}
                  </span>
                  <i className={`bi bi-chevron-down arrow ${isOpenTime ? "open" : ""}`}></i>
                </div>

                {isOpenTime && activeTab === "hourly" && (
                  <div className="custom-dropdown-list">
                    {hourlyDurations.map((value) => (
                      <div
                        key={value}
                        className={`custom-dropdown-item ${time === value ? "selected" : ""}`}
                        onClick={() => {
                          setTime(value);
                          setIsOpenTime(false);
                        }}
                      >
                        <i className="bi bi-hourglass-split"></i>
                        {parseInt(value, 10)} {t.booking.hours}
                      </div>
                    ))}
                  </div>
                )}

                {isOpenTime && activeTab !== "hourly" && (
                  <div className="custom-dropdown-list">
                    {availableTimes.length === 0 ? (
                      <div className="custom-dropdown-item" style={{ opacity: 0.5, cursor: 'default' }}>
                        {t.booking.noTimes}
                      </div>
                    ) : (
                      availableTimes.map((value) => (
                        <div
                          key={value}
                          className={`custom-dropdown-item ${time === value ? "selected" : ""}`}
                          onClick={() => {
                            setTime(value);
                            setIsOpenTime(false);
                          }}
                        >
                          <i className="bi bi-clock-fill"></i>
                          {value}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>

        <button type="button" className="search-button" onClick={handleSearch}>
          {activeTab === "hourly" ? t.booking.hourlySearch : t.booking.search}
          <i className="bi bi-arrow-right"></i>
        </button>
        </>
        )}

        {activeTab === "tours" && (
          <div className="tours-tab-content">
            {toursLoading ? (
              <div className="tours-tab-loading">
                <i className="bi bi-arrow-repeat"></i>
                <p>{t.booking.toursLoading}</p>
              </div>
            ) : tours.length === 0 ? (
              <div className="tours-tab-empty">
                <i className="bi bi-compass"></i>
                <h3>{t.booking.toursEmptyTitle}</h3>
                <p>
                  {t.booking.toursEmptyText}{" "}
                  <a href={`tel:${PHONE_NUMBER}`}>{PHONE_DISPLAY}</a>
                </p>
              </div>
            ) : (
              <div className="tours-tab-grid">
                {tours.map((tour) => {
                  const name = getTourName(tour);
                  const message = t.booking.tourWhatsappMessage.replace("{name}", name);
                  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
                  return (
                    <div className="tour-search-card" key={tour.id ?? tour.Id ?? name}>
                      <div className="tour-search-image">
                        <img src={getTourImage(tour)} alt={name} />
                      </div>
                      <div className="tour-search-info">
                        <h4>{name}</h4>
                        {getTourDescription(tour) && <p>{getTourDescription(tour)}</p>}
                        <div className="tour-search-tags">
                          {getTourDuration(tour) && (
                            <span><i className="bi bi-clock"></i> {getTourDuration(tour)}</span>
                          )}
                        </div>
                        <a
                          className="tour-search-button"
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <i className="bi bi-whatsapp"></i>
                          {t.booking.tourBookButton}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {activeTab !== "tours" && searched && (
        <div className="search-result-wrapper">
          {showVehicles && (
            <div className="vehicles-result" id="vehicles-result">
              <div className="result-heading">
                <span className="result-label">{t.booking.result}</span>
                <h3>{t.booking.availableVehicles}</h3>
              </div>

              {formError && <div className="form-error">{formError}</div>}

              {(vehiclesLoading || searching) && (
                <div className="vehicles-loading">
                  <i className="bi bi-arrow-repeat"></i>
                  <p>{t.booking.loading}</p>
                </div>
              )}

              {!vehiclesLoading && !searching && searchResults.length === 0 && (
                <div className="vehicles-error">
                  <i className="bi bi-car-front"></i>
                  <p>{t.booking.noVehicles}</p>
                </div>
              )}

              {!vehiclesLoading && !searching && searchResults.length > 0 && (
                <div className="vehicle-result-list">
                  {searchResults.map((vehicle) => {
                    const vehicleName = getVehicleName(vehicle);
                    return (
                      <div className="vehicle-result-card" key={getVehicleId(vehicle)}>
                        <div className="vehicle-result-image">
                          <img src={getVehicleImage(vehicle)} alt={vehicleName} />
                        </div>
                        <div className="vehicle-result-info">
                          <div className="vehicle-result-top">
                            <span className="vehicle-category">{getVehicleCategory(vehicle)}</span>
                          </div>
                          <h4>{vehicleName}</h4>
                          <button type="button" onClick={() => handleVehicleSelect(vehicle)}>
                            {t.booking.selectVehicle}
                            <i className="bi bi-check2"></i>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {showBookingForm && !reservationComplete && (
            <form id="booking-form" className="booking-form" onSubmit={handleReservation}>
              <div className="result-heading">
                <span className="result-label">{t.booking.lastStep}</span>
                <h3>{t.booking.passengerInfo}</h3>
              </div>

              {formError && <div className="form-error">{formError}</div>}

              {/* YOLCU / BAGAJ SAYISI (+ / -) — üst sınır seçilen aracın kapasitesi */}
              <div className="count-steppers">
                {[
                  {
                    key: "passenger",
                    icon: "bi-person",
                    label: t.booking.passenger,
                    value: passengerCount,
                    set: setPassengerCount,
                    min: 1,
                    max: Number(getVehicleSeats(selectedVehicle)) || 20,
                  },
                  {
                    key: "luggage",
                    icon: "bi-suitcase",
                    label: t.booking.luggage,
                    value: luggageCount,
                    set: setLuggageCount,
                    min: 0,
                    max: Number(getVehicleLuggage(selectedVehicle)) || 20,
                  },
                ].map((c) => (
                  <div className="count-stepper" key={c.key}>
                    <span className="count-stepper-label">
                      <i className={`bi ${c.icon}`}></i>
                      {c.label}
                    </span>
                    <div className="count-stepper-controls">
                      <button
                        type="button"
                        onClick={() => c.set((n) => Math.max(c.min, n - 1))}
                        disabled={c.value <= c.min}
                        aria-label={`${c.label} -`}
                      >
                        <i className="bi bi-dash-lg"></i>
                      </button>
                      <output aria-live="polite">{c.value}</output>
                      <button
                        type="button"
                        onClick={() => c.set((n) => Math.min(c.max, n + 1))}
                        disabled={c.value >= c.max}
                        aria-label={`${c.label} +`}
                      >
                        <i className="bi bi-plus-lg"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-group">
                <label>{t.booking.fullName} *</label>
                <input
                  type="text"
                  placeholder={t.booking.fullNamePlaceholder}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>{t.booking.phone} *</label>
                <input
                  type="tel"
                  placeholder={t.booking.phonePlaceholder}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>{t.booking.email}</label>
                <input
                  type="email"
                  placeholder={t.booking.emailPlaceholder}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>
              {/* UÇUŞ BİLGİLERİ PANELİ */}
              <div className={`flight-panel ${showFlightFields ? "open" : ""}`}>
                <div className="flight-panel-head">
                  <div className="flight-panel-icon"><i className="bi bi-airplane-fill"></i></div>
                  <div className="flight-panel-text">
                    <strong>{t.booking.flightTitle}</strong>
                    <small>{t.booking.flightSubtitle}</small>
                  </div>
                  {showFlightFields ? (
                    <button type="button" className="flight-panel-toggle" onClick={() => setFlightPanelOpen(false)}>
                      <i className="bi bi-dash-lg"></i> {t.booking.flightRemove}
                    </button>
                  ) : (
                    <button type="button" className="flight-panel-toggle add" onClick={() => setFlightPanelOpen(true)}>
                      <i className="bi bi-plus-lg"></i> {t.booking.flightAdd}
                    </button>
                  )}
                </div>

                {showFlightFields && (
                  <div className="flight-panel-fields">
                    <div className="form-group">
                      <label>{t.booking.flightNumber}</label>
                      <input
                        type="text"
                        placeholder={t.booking.flightNumberPlaceholder}
                        value={flightNumber}
                        maxLength={12}
                        onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div className="form-group">
                      <label>{t.booking.airline}</label>
                      <input
                        type="text"
                        placeholder={t.booking.airlinePlaceholder}
                        value={airline}
                        maxLength={60}
                        onChange={(e) => setAirline(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>{t.booking.flightTime}</label>
                      <input type="time" value={flightTime} onChange={(e) => setFlightTime(e.target.value)} />
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>{t.booking.note}</label>
                <textarea
                  placeholder={t.booking.notePlaceholder}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                />
              </div>

              <div className="reservation-summary">
                <h4>{t.booking.summary}</h4>
                <div>
                  <span>{t.booking.from}</span>
                  <strong>{from}</strong>
                </div>
                <div>
                  <span>{t.booking.to}</span>
                  <strong>{to}</strong>
                </div>
                <div>
                  <span>{t.booking.date}</span>
                  <strong>
                    {date ? new Date(`${date}T00:00:00`).toLocaleDateString(dateLocale) : ""} {time}
                  </strong>
                </div>
                <div>
                  <span>{t.booking.passenger}</span>
                  <strong>{passengerCount}</strong>
                </div>
                <div>
                  <span>{t.booking.luggage}</span>
                  <strong>{luggageCount}</strong>
                </div>
                <div>
                  <span>{t.booking.vehicle}</span>
                  <strong>{getVehicleName(selectedVehicle)}</strong>
                </div>
                {showFlightFields && (flightNumber.trim() || flightTime) && (
                  <div>
                    <span>{t.booking.flightSummary}</span>
                    <strong>
                      {[flightNumber.trim(), airline.trim(), flightTime].filter(Boolean).join(" · ")}
                    </strong>
                  </div>
                )}
              </div>

              <button type="submit" className="reservation-submit" disabled={submitting}>
                {submitting ? t.booking.loading : t.booking.complete}
                <i className="bi bi-check-circle"></i>
              </button>
            </form>
          )}

          {reservationComplete && (
            <div className="reservation-success" id="reservation-success">
              <div>
                <span className="result-label">{t.booking.result}</span>
                <h3>{t.booking.successTitle}</h3>
                <p>{t.booking.successText}</p>
                <a
                  className="reservation-success-whatsapp"
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i className="bi bi-whatsapp"></i>
                  {t.booking.successWhatsapp}
                </a>
              </div>
              <i className="bi bi-check-circle-fill"></i>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default BookingSearch;