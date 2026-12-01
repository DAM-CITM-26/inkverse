import { useState } from "react";
import notifications from "../data/notificaciones.json";
import { cambiarOpcion } from "../utils/notifications";
import PageHeader from "../components/molecules/PageHeader";
import ToggleOption from "../components/molecules/ToggleOption";

function NotificationsPage() {
  const [opciones, setOpciones] = useState(notifications);

  function handleCambio(id, enabled) {
    setOpciones((prev) => cambiarOpcion(prev, id, enabled));
  }

  return (
    <div className="notifications-page">
      <PageHeader title="Notifications" backTo="/profile" />

      <ul className="notifications-page__list">
        {opciones.map((opcion) => (
          <li key={opcion.id}>
            <ToggleOption
              title={opcion.title}
              description={opcion.description}
              valor={opcion.enabled}
              onCambio={(enabled) => handleCambio(opcion.id, enabled)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default NotificationsPage;