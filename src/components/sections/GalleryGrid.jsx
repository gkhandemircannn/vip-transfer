import { useCallback, useEffect, useMemo, useState } from "react";
import SmartImage from "../SmartImage";
import { useLanguage } from "../../context/LanguageContext";

// Galeri ızgarası + tıklayınca büyüyen görüntüleyici (lightbox).
// groups: [{ title, items: [{ src, fallback, title }] }]
function GalleryGrid({ groups }) {
  const { t } = useLanguage();
  const [missing, setMissing] = useState({});
  const [openIndex, setOpenIndex] = useState(null);

  const markMissing = useCallback((src) => {
    setMissing((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, []);

  // Lightbox'ta gezinmek için görünen tüm fotoğrafların düz listesi
  const visible = useMemo(
    () => groups.flatMap((g) => g.items).filter((item) => !missing[item.src]),
    [groups, missing]
  );

  const close = () => setOpenIndex(null);
  const move = useCallback(
    (step) => setOpenIndex((i) => (i == null ? i : (i + step + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    if (openIndex == null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex, move]);

  const current = openIndex != null ? visible[openIndex] : null;

  return (
    <>
      {groups.map((group) => {
        const items = group.items.filter((item) => !missing[item.src]);
        if (items.length === 0) return null;
        return (
          <div className="gallery-group" key={group.title}>
            <h3 className="gallery-group-title">{group.title}</h3>
            <div className="gallery-grid">
              {group.items.map((item) =>
                missing[item.src] ? null : (
                  <button
                    type="button"
                    className="gallery-item"
                    key={item.src}
                    onClick={() => setOpenIndex(visible.findIndex((v) => v.src === item.src))}
                  >
                    <SmartImage
                      src={item.src}
                      fallback={item.fallback}
                      alt={item.title}
                      hideOnError
                      onMissing={() => markMissing(item.src)}
                    />
                    <span>{item.title}</span>
                  </button>
                )
              )}
            </div>
          </div>
        );
      })}

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={close}>
          <button type="button" className="lightbox-close" onClick={close} aria-label={t.sections.close}>
            <i className="bi bi-x-lg"></i>
          </button>
          {visible.length > 1 && (
            <button
              type="button"
              className="lightbox-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                move(-1);
              }}
              aria-label="Önceki"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
          )}
          <figure onClick={(e) => e.stopPropagation()}>
            <SmartImage src={current.src} fallback={current.fallback} alt={current.title} />
            <figcaption>{current.title}</figcaption>
          </figure>
          {visible.length > 1 && (
            <button
              type="button"
              className="lightbox-nav next"
              onClick={(e) => {
                e.stopPropagation();
                move(1);
              }}
              aria-label="Sonraki"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default GalleryGrid;
