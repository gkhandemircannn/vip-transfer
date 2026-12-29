import SmartImage from "../SmartImage";
import { useLanguage } from "../../context/LanguageContext";
import { featuredServices, pickText } from "../../data/siteContent";
import { WHATSAPP_NUMBER } from "../../data/siteData";

// "Öne Çıkanlar" — fotoğraflı hizmet kartları + "Online Bilgi Al" (WhatsApp)
function FeaturedServices() {
  const { t, language } = useLanguage();
  const s = t.sections;

  return (
    <section className="featured-section" id="services">
      <div className="container">
        <div className="title-rule">
          <span className="title-rule-line" />
          <h2>
            {s.featuredTitle} <strong>{s.featuredAccent}</strong>
          </h2>
          <span className="title-rule-line" />
        </div>
        <p className="title-rule-text">{s.featuredText}</p>

        <div className="featured-grid">
          {featuredServices.map((item) => {
            const title = pickText(item.title, language);
            const message = s.infoMessage.replace("{name}", title);
            return (
              <article className="featured-card" key={item.id}>
                <div className="framed-image">
                  <SmartImage src={item.image} fallback={item.fallback} alt={title} />
                </div>
                <h3>{title}</h3>
                <a
                  className="outline-pill"
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.infoButton}
                </a>
                <p>{pickText(item.description, language)}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FeaturedServices;
