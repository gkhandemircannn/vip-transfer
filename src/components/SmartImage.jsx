import { useEffect, useState } from "react";

// Fotoğraf yüklenemezse önce "fallback" görselini dener; o da yoksa
// hideOnError=true ise hiç göstermez (onMissing ile üst bileşene haber verir).
function SmartImage({ src, fallback, alt = "", hideOnError = false, onMissing, ...rest }) {
  const [current, setCurrent] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrent(src);
    setFailed(false);
  }, [src]);

  const handleError = () => {
    if (fallback && current !== fallback) {
      setCurrent(fallback);
      return;
    }
    setFailed(true);
    onMissing?.();
  };

  if (failed && hideOnError) return null;

  return <img src={current} alt={alt} loading="lazy" onError={handleError} {...rest} />;
}

export default SmartImage;
