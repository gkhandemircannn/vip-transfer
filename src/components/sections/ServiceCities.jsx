import { useLanguage } from "../../context/LanguageContext";
import { serviceCities } from "../../data/siteContent";
import { WHATSAPP_NUMBER } from "../../data/siteData";

// "Hizmet Verdiğimiz İller"
function ServiceCities() {
  const { t } = useLanguage();
  const s = t.sections;

  return (
    <section className="cities-section" id="cities">
      <div className="container">
        <div className="section-heading">
          <span>{s.citiesLabel}</span>
          <h2>
            {s.citiesTitle} <strong>{s.citiesAccent}</strong>
          </h2>
          <p>{s.citiesText}</p>
        </div>

        <div className="cities-grid">
          {serviceCities.map((city) => (
            <div className="city-chip" key={city.name}>
              <i className="bi bi-geo-alt-fill"></i>
              <div>
                <strong>{city.name}</strong>
                {city.note && <small>{city.note}</small>}
              </div>
            </div>
          ))}
        </div>

        <a
          className="cities-ask"
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
        >
          <i className="bi bi-whatsapp"></i>
          {s.citiesAsk}
        </a>
      </div>
    </section>
  );
}

export default ServiceCities;
