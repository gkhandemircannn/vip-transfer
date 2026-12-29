import { useEffect, useMemo, useRef, useState } from "react";
import { getLocationName } from "../api";
import { useLanguage } from "../context/LanguageContext";
import {
  LOCATION_GROUP_ICONS,
  LOCATION_GROUP_ORDER,
  getLocationGroup,
  normalizeText,
} from "../data/turkeyLocations";

// ==========================================
// NEREDEN / NEREYE ARAMA KUTUSU
// ==========================================
// Kullanıcı yazdıkça konumlar filtrelenir. Türkçe karakterler sadeleştirildiği
// için "sisli" -> "Şişli", "uludag" -> "Uludağ" eşleşir. Sonuçlar gruplu
// (Havalimanları, İstanbul İlçeleri, Turistik Yerler, 81 İl...) gösterilir.
// Listede olmayan bir adres/otel yazılırsa "... adresini kullan" seçeneği çıkar.

const MIN_CUSTOM_LENGTH = 3;

function LocationSearchField({
  label,
  value,
  placeholder,
  locations,
  disabledName,
  isOpen,
  onOpenChange,
  onSelect,
  onClear,
}) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Menü kapanınca yazılan arama metnini sıfırla
  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const normalizedQuery = normalizeText(query);

  const groups = useMemo(() => {
    const items = locations
      .map((loc) => {
        const name = getLocationName(loc);
        return {
          name,
          id: loc.id ?? loc.Id ?? null,
          group: getLocationGroup(loc.type ?? loc.Type),
          normalized: normalizeText(name),
        };
      })
      .filter((item) => !normalizedQuery || item.normalized.includes(normalizedQuery));

    // Aranan kelimeyle BAŞLAYANLAR önce gelsin ("kad" -> Kadıköy, sonra Uçhisar değil)
    if (normalizedQuery) {
      items.sort(
        (a, b) =>
          (a.normalized.startsWith(normalizedQuery) ? 0 : 1) -
          (b.normalized.startsWith(normalizedQuery) ? 0 : 1)
      );
    }

    return LOCATION_GROUP_ORDER.map((key) => ({
      key,
      items: items.filter((item) => item.group === key),
    })).filter((group) => group.items.length > 0);
  }, [locations, normalizedQuery]);

  const hasExactMatch = groups.some((group) =>
    group.items.some((item) => item.normalized === normalizedQuery)
  );
  const showCustomOption = query.trim().length >= MIN_CUSTOM_LENGTH && !hasExactMatch;

  // Klavye ile gezinilebilen (seçilebilir) öğelerin düz listesi
  const selectableItems = useMemo(() => {
    const list = groups
      .flatMap((group) => group.items)
      .filter((item) => item.name !== disabledName);
    if (showCustomOption) list.push({ name: query.trim(), id: null, custom: true });
    return list;
  }, [groups, disabledName, showCustomOption, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const choose = (item) => {
    if (!item || item.name === disabledName) return;
    onSelect(item.name, item.id);
    onOpenChange(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) onOpenChange(true);
      setActiveIndex((index) => Math.min(index + 1, selectableItems.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (isOpen) choose(selectableItems[activeIndex]);
    } else if (event.key === "Escape") {
      onOpenChange(false);
      inputRef.current?.blur();
    } else if (event.key === "Tab") {
      onOpenChange(false);
    }
  };

  const activeItem = selectableItems[activeIndex];

  return (
    <div className={`isp-field custom-select-wrapper location-search-field ${isOpen ? "is-open" : ""}`}>
      <span className="isp-field-label">{label}</span>

      <div
        className="custom-select-trigger"
        onClick={() => {
          inputRef.current?.focus();
          onOpenChange(true);
        }}
      >
        <i className="bi bi-geo-alt"></i>
        <input
          ref={inputRef}
          type="text"
          className="location-search-input"
          value={isOpen ? query : value}
          placeholder={isOpen ? value || t.booking.searchPlaceholder : placeholder}
          onFocus={() => onOpenChange(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            if (!isOpen) onOpenChange(true);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={label}
          role="combobox"
          aria-expanded={isOpen}
        />
        {!value && <i className={`bi ${isOpen ? "bi-search" : "bi-chevron-down"} arrow`}></i>}
      </div>

      {isOpen && (
        <div className="custom-dropdown-list location-dropdown-list" ref={listRef} role="listbox">
          {groups.map((group) => (
            <div className="location-group" key={group.key}>
              <div className="location-group-title">
                <i className={`bi ${LOCATION_GROUP_ICONS[group.key]}`}></i>
                {t.booking.groups[group.key]}
              </div>
              {group.items.map((item) => {
                const isDisabled = item.name === disabledName;
                const isActive = !isDisabled && activeItem && activeItem.name === item.name && !activeItem.custom;
                return (
                  <div
                    key={`${group.key}-${item.id ?? item.name}`}
                    role="option"
                    aria-selected={value === item.name}
                    data-active={isActive ? "true" : undefined}
                    className={`custom-dropdown-item ${value === item.name ? "selected" : ""} ${
                      isActive ? "active" : ""
                    } ${isDisabled ? "disabled-item" : ""}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(item)}
                  >
                    <i className={`bi ${LOCATION_GROUP_ICONS[group.key]}`}></i>
                    {item.name}
                  </div>
                );
              })}
            </div>
          ))}

          {showCustomOption && (
            <div
              role="option"
              data-active={activeItem?.custom ? "true" : undefined}
              className={`custom-dropdown-item location-custom-option ${activeItem?.custom ? "active" : ""}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose({ name: query.trim(), id: null })}
            >
              <i className="bi bi-pencil-square"></i>
              {t.booking.useCustom.replace("{q}", query.trim())}
            </div>
          )}

          {groups.length === 0 && !showCustomOption && (
            <div className="location-empty">
              <i className="bi bi-search"></i>
              {t.booking.noResults}
            </div>
          )}
        </div>
      )}

      {value && !isOpen && (
        <button
          type="button"
          className="isp-clear"
          aria-label="Temizle"
          onClick={(event) => {
            event.stopPropagation();
            onClear();
          }}
        >
          <i className="bi bi-x"></i>
        </button>
      )}
    </div>
  );
}

export default LocationSearchField;
