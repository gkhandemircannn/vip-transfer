import { useLanguage } from "../context/LanguageContext";
import { languageOptions } from "../locales/index.js";

function LanguageSelector() {
  const { language, changeLanguage } = useLanguage();

  return (
    <div className="language-selector">
      <i className="bi bi-globe2"></i>

      <select value={language} onChange={(e) => changeLanguage(e.target.value)}>
        {languageOptions.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default LanguageSelector;
