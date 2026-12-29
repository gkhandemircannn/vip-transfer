import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-5">
            <a href="/" className="footer-logo">
              <img src="/images/hdtravel-logo-yazi.png" alt="HD Travel" className="brand-logo" width="551" height="138" />
            </a>
            <p className="footer-description">{t.footer.description}</p>
            <h4 className="footer-follow">{t.footer.follow}</h4>
            <div className="footer-social">
              <a href="https://www.instagram.com/hdtravel34/" target="_blank" rel="noreferrer">
                <i className="bi bi-instagram"></i>
              </a>
              <a
                href="https://www.instagram.com/hdtravel34/"
                target="_blank"
                rel="noreferrer"
                className="footer-social-handle"
              >
                @hdtravel34
              </a>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h4>{t.footer.menu}</h4>
            <ul>
              <li>
                <Link to="/">{t.nav.home}</Link>
              </li>
              <li>
                <a href="/#services">{t.nav.services}</a>
              </li>
              <li>
                <a href="/#vehicles">{t.nav.vehicles}</a>
              </li>
              <li>
                <Link to="/blog">{t.nav.blog}</Link>
              </li>
              <li>
                <a href="/#about">{t.nav.about}</a>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h4>{t.nav.services}</h4>
            <ul>
              <li>
                <a href="/#reservation">{t.footer.airport}</a>
              </li>
              <li>
                <a href="/#services">{t.footer.meet}</a>
              </li>
              <li>
                <a href="/#reservation">{t.footer.city}</a>
              </li>
              <li>
                <a href="/#reservation">{t.footer.vip}</a>
              </li>
              <li>
                <a href="/#reservation">{t.footer.driver}</a>
              </li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h4>{t.nav.contact}</h4>
            <div className="footer-contact">
              <p>
                <i className="bi bi-telephone"></i>
                +90 532 626 14 60
              </p>
              <p>
                <i className="bi bi-envelope"></i>
                info@hdtravel.com.tr
              </p>
              <p>
                <i className="bi bi-geo-alt"></i>
                Osmaniye Mah. Fil Damı Sok. Bakırköy / İstanbul
              </p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 HD TRAVEL. {t.footer.rights}</p>
          <div>
            <a href="/gizlilik-politikasi">{t.footer.privacy}</a>
            <a href="/kvkk-aydinlatma-metni">{t.footer.kvkk}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
