import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import LanguageSelector from "./LanguageSelector";
import { useLanguage } from "../context/LanguageContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  // Ana sayfadaysak ilgili bölüme kaydır; başka sayfadaysak ana sayfaya git.
  const scrollToReservation = () => {
    closeMenu();
    if (isHome) {
      document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = "/#reservation";
    }
  };

  // "/#bolum" linkleri hem ana sayfada hem iç sayfalarda çalışır
  const sectionLinks = [
    { href: "/#services", label: t.nav.services },
    { href: "/#vehicles", label: t.nav.vehicles },
  ];

  return (
    <nav className={`vip-navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <img src="/images/hdtravel-logo-yazi.png" alt="HD Travel" className="brand-logo" width="551" height="138" />
        </Link>

        <div className={`nav-links ${menuOpen ? "mobile-open" : ""}`}>
          <Link to="/" onClick={closeMenu}>
            {t.nav.home}
          </Link>
          {sectionLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
          <Link to="/blog" onClick={closeMenu} className={pathname.startsWith("/blog") ? "active" : ""}>
            {t.nav.blog}
          </Link>
          <a href="/#about" onClick={closeMenu}>
            {t.nav.about}
          </a>
          <a href="/#contact" onClick={closeMenu}>
            {t.nav.contact}
          </a>
          <button type="button" className="nav-reservation" onClick={scrollToReservation}>
            {t.nav.booking}
          </button>
        </div>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          <i className={menuOpen ? "bi bi-x-lg" : "bi bi-list"}></i>
        </button>

        <LanguageSelector />
      </div>
    </nav>
  );
}

export default Navbar;
