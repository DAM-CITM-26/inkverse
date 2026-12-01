import ToggleSwitch from "../atoms/ToggleSwitch";

function ToggleOption({ title, description, valor, onCambio }) {
  return (
    <div className="toggle-option">
      <div className="toggle-option__text">
        <p className="toggle-option__title">{title}</p>
        <p className="toggle-option__description">{description}</p>
      </div>
      <ToggleSwitch valor={valor} onCambio={onCambio} label={title} />
    </div>
  );
}

export default ToggleOption;