import { createContext, useContext, useEffect, useState } from "react";
import { translations, RTL_LANGUAGES } from "../locales/index.js";

// Çeviriler artık src/locales/ klasöründe, her dil ayrı dosyada:
// tr, en, ar, ru, es (İspanyolca), fr (Fransızca), zh (Çince), de (Almanca).
// Yeni bir metin eklerken 8 dosyanın hepsine aynı anahtarı eklemeyi unutmayın.

const LanguageContext = createContext(null);

// Bir dilde eksik kalan anahtar olursa İngilizce (o da yoksa Türkçe) metin
// gösterilsin diye çevirileri birleştiriyoruz. Diziler olduğu gibi alınır.
const isPlainObject = (v) => v && typeof v === "object" && !Array.isArray(v);
const mergeDeep = (base, override) => {
  if (!isPlainObject(base) || !isPlainObject(override)) return override ?? base;
  const out = { ...base };
  Object.keys(override).forEach((key) => {
    out[key] = mergeDeep(base[key], override[key]);
  });
  return out;
};
const resolvedTranslations = Object.fromEntries(
  Object.entries(translations).map(([code, value]) => [
    code,
    mergeDeep(mergeDeep(translations.tr, translations.en), value),
  ])
);

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem("language");
    if (saved && translations[saved]) return saved;
  } catch {
    // localStorage kullanılamıyorsa varsayılana düş
  }
  return "tr";
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    try {
      localStorage.setItem("language", language);
    } catch {
      // yoksay
    }

    document.documentElement.lang = language;
    document.documentElement.dir = RTL_LANGUAGES.includes(language) ? "rtl" : "ltr";
  }, [language]);

  const changeLanguage = (newLanguage) => {
    if (translations[newLanguage]) {
      setLanguage(newLanguage);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        t: resolvedTranslations[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
};
