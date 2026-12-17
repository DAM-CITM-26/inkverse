import styles from './ToggleSwitch.module.css'

function ToggleSwitch({ valor, onCambio, label }) {
  return (
    <label className={styles.toggle}>
      <input
        type="checkbox"
        role="switch"
        className="toggle__input"
        checked={valor}
        onChange={(e) => onCambio(e.target.checked)}
        aria-label={label}
      />
      <span className="toggle__track" aria-hidden="true" />
    </label>
  );
}

export default ToggleSwitch;
