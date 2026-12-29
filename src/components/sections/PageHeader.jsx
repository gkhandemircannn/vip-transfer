import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

// İç sayfaların üst bandı: başlık + "Ana Sayfa / Blog" gibi yol göstergesi
function PageHeader({ title, crumbs = [] }) {
  const { t } = useLanguage();

  return (
    <header className="page-header">
      <div className="container">
        <h1>{title}</h1>
        <nav className="page-breadcrumb" aria-label="breadcrumb">
          <Link to="/">{t.nav.home}</Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label}>
              <i className="bi bi-chevron-right"></i>
              {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <em>{crumb.label}</em>}
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default PageHeader;
