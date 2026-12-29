import { useLanguage } from "../context/LanguageContext";
import { PHONE_NUMBER } from "../data/siteData";

// Sadece mobilde görünen, sol altta sabit duran "Hemen Ara" butonu.
// (Görünürlük index.css içindeki .call-button media query'si ile yönetiliyor.)
function CallButton() {
  const { t } = useLanguage();

  return (
    <a href={`tel:${PHONE_NUMBER}`} className="call-button" aria-label={t.nav.callNow}>
      <span className="call-button-icon">
        <i className="bi bi-telephone-fill"></i>
      </span>
      <span className="call-button-text">{t.nav.callNow}</span>
    </a>
  );
}

export default CallButton;
