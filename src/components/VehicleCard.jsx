import { useLanguage } from "../context/LanguageContext";

function VehicleCard({ vehicle, onChoose }) {
  const { t } = useLanguage();
  const image = vehicle.image || "/images/mercedes-v.jpg";

  const handleClick = (e) => {
    e.preventDefault();
    onChoose?.(vehicle.id);
    document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <article className="vehicle-card">
      <div className="vehicle-image">
        <img src={image} alt={vehicle.title} />
        <span>{vehicle.type || "HD Travel"}</span>
      </div>
      <div className="vehicle-body">
        <h3>{vehicle.title}</h3>
        <a href="#reservation" className="vehicle-action" onClick={handleClick}>
          {t.home.viewVehicle}
          <i className="bi bi-arrow-right"></i>
        </a>
      </div>
    </article>
  );
}

export default VehicleCard;
