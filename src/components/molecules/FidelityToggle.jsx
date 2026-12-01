import ToggleSwitch from "../atoms/ToggleSwitch";

function FidelityToggle({ valor, onCambio }) {
  return (
    <div className="fidelity-toggle">
      <span className="fidelity-toggle__label">Fidelity</span>
      <ToggleSwitch valor={valor} onCambio={onCambio} label="Fidelity" />
    </div>
  );
}

export default FidelityToggle;