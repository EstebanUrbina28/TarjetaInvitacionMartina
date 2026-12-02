document.addEventListener("DOMContentLoaded", async () => {
  // =====================================
  // CONFIGURACIÓN DE LA INVITACIÓN
  // =====================================

  const cfg = window.APP_CONFIG;
  let data = { ...cfg.defaults };

  if (cfg.appsScriptUrl) {
    try {
      const response = await fetch(cfg.appsScriptUrl + "?action=getConfig");

      if (response.ok) {
        data = { ...data, ...(await response.json()) };
      }
    } catch (error) {
      console.warn("No se pudo cargar la configuración remota.", error);
    }
  }

  const put = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value || "");
  };

  put("childName", data.childName);
  put("message", data.message);
  put("parents", data.parents);
  put("godparents", data.godparents);
  put("churchPlace", data.churchPlace);
  put("churchDateTime", data.churchDateTime);
  put("partyPlace", data.partyPlace);
  put("partyTime", data.partyTime);
  put("eventDate", data.eventDate);

  const photo = document.getElementById("childPhoto");

  if (photo && data.photoUrl) {
    photo.src = data.photoUrl;
  }

  // =====================================
  // MÚSICA
  // =====================================

  const music = document.getElementById("backgroundMusic");
  const musicButton = document.getElementById("musicButton");

  if (music && musicButton) {
    musicButton.addEventListener("click", async () => {
      try {
        if (music.paused) {
          await music.play();
        } else {
          music.pause();
        }
      } catch (error) {
        alert(
          "No se pudo reproducir el audio. Comprueba el archivo de música.",
        );
      }
    });
  }

  // =====================================
  // FORMULARIO Y MENÚS
  // =====================================

  const peopleInput = document.getElementById("people");
  const menuContainer = document.getElementById("menuContainer");
  const menuSection = document.getElementById("menuSection");

  const form = document.getElementById("rsvpForm");
  const msg = document.getElementById("formMessage");

  const menuOptions = [
    { value: "Cuy asado", label: "🍗 1/2 Cuy asado" },
    { value: "Frito pastuso", label: "🍗 Frito pastuso" },
    { value: "Carne a la plancha", label: "🥩 Carne a la plancha (cerdo, res o pollo)", },
    { value: "Alitas de pollo", label: "🍗 Alitas de pollo bañadas en salsa BBQ + 🍟 papa a la francesa",},
  ];

  // =====================================
  // GENERAR MENÚS POR ASISTENTE
  // =====================================

  function generarMenus() {
    const attendance = document.querySelector(
      'input[name="attendance"]:checked',
    )?.value;

    if (attendance === "No") {
      menuContainer.innerHTML = "";
      menuSection.style.display = "none";
      return;
    }

    menuSection.style.display = "block";

    const cantidad = Math.max(0, Math.min(30, Number(peopleInput.value) || 0));

    const menusAnteriores = [
      ...menuContainer.querySelectorAll(".guest-menu-item"),
    ].map((item) => ({
      menu: item.querySelector(".guest-menu")?.value || "",
      infantil: item.querySelector(".infantil-menu")?.value || "",
    }));

    menuContainer.innerHTML = "";

    for (let i = 0; i < cantidad; i++) {
      const wrapper = document.createElement("div");
      wrapper.className = "guest-menu-item";

      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = `Menú del asistente ${i + 1}`;

      const select = document.createElement("select");
      select.className = "styled-control guest-menu";
      select.name = `menus[${i}]`;
      select.required = true;

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Selecciona un menú";
      placeholder.disabled = true;
      placeholder.selected = true;

      select.appendChild(placeholder);

      menuOptions.forEach((option) => {
        const optionElement = document.createElement("option");
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        select.appendChild(optionElement);
      });

      select.value = menusAnteriores[i]?.menu || "";

      const infantilLabel = document.createElement("label");
      infantilLabel.className = "field-label";
      infantilLabel.textContent = "¿Menú infantil?";

      const infantilSelect = document.createElement("select");
      infantilSelect.className = "styled-control infantil-menu";
      infantilSelect.name = `menuInfantil[${i}]`;
      infantilSelect.required = true;

      infantilSelect.innerHTML = `
        <option value="">Selecciona una opción</option>
        <option value="Sí">Sí</option>
        <option value="No">No</option>
      `;

      infantilSelect.value = menusAnteriores[i]?.infantil || "";

      wrapper.appendChild(label);
      wrapper.appendChild(select);
      wrapper.appendChild(infantilLabel);
      wrapper.appendChild(infantilSelect);

      menuContainer.appendChild(wrapper);
    }
  }

  // =====================================
  // CANTIDAD DE ASISTENTES
  // =====================================

  document.getElementById("minusPeople").addEventListener("click", () => {
    peopleInput.value = Math.max(0, (Number(peopleInput.value) || 0) - 1);

    generarMenus();
  });

  document.getElementById("plusPeople").addEventListener("click", () => {
    peopleInput.value = Math.min(30, (Number(peopleInput.value) || 0) + 1);

    generarMenus();
  });

  peopleInput.addEventListener("input", generarMenus);
  peopleInput.addEventListener("change", generarMenus);

  // =====================================
  // TIPO DE ASISTENCIA
  // =====================================

  document.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (
        radio.checked &&
        radio.value === "Sí" &&
        Number(peopleInput.value) < 1
      ) {
        peopleInput.value = 1;
      }

      generarMenus();
    });
  });

  // Generar los menús iniciales
  generarMenus();

  // =====================================
  // ENVIAR CONFIRMACIÓN A GOOGLE SHEETS
  // =====================================

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!cfg.appsScriptUrl) {
      msg.textContent =
        "La confirmación todavía no está conectada. Configura la URL de Google Apps Script.";
      return;
    }

    const attendance = form.querySelector(
      'input[name="attendance"]:checked',
    )?.value;

    const guestName = form.querySelector('[name="guestName"]').value.trim();

    let cantidad = Number(peopleInput.value);

    if (attendance === "No") {
      cantidad = 0;
    }

    if (
      !guestName ||
      !attendance ||
      !Number.isInteger(cantidad) ||
      cantidad < 0 ||
      cantidad > 30 ||
      (attendance === "Sí" && cantidad < 1)
    ) {
      msg.textContent = "Verifica los datos del formulario.";
      return;
    }

    // Obtener los menús de cada asistente
    const menus =
      attendance === "Sí"
        ? [...menuContainer.querySelectorAll(".guest-menu")].map(
            (select) => select.value,
          )
        : [];

    const menuInfantil =
      attendance === "Sí"
        ? [...menuContainer.querySelectorAll(".infantil-menu")].map(
            (select) => select.value,
          )
        : [];

    if (
      attendance === "Sí" &&
      (menus.some((menu) => !menu) || menuInfantil.some((menu) => !menu))
    ) {
      msg.textContent =
        "Selecciona el menú y la opción infantil de cada asistente.";
      return;
    }

    // Preparar información para Google Apps Script
    const payload = {
      action: "rsvp",
      guestName: guestName,
      attendance: attendance,
      people: cantidad,
      menus: menus,
      menuInfantil: menuInfantil,
    };

    const button = form.querySelector(".submit-button");

    button.disabled = true;
    button.textContent = "Enviando...";
    msg.textContent = "";

    try {
      await fetch(cfg.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
      });

      document.getElementById("rsvpContent").hidden = true;

      document.getElementById("thankYou").hidden = false;

      document.getElementById("thankYou").scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    } catch (error) {
      console.error("Error al enviar la confirmación:", error);

      msg.textContent =
        "No fue posible enviar la respuesta. Inténtalo nuevamente.";
    } finally {
      button.disabled = false;
      button.innerHTML = "<span>✓</span> Confirmar asistencia";
    }
  });
});

function doGet(e) {
  if (e && e.parameter && e.parameter.action === "getConfig") {
    return ContentService.createTextOutput("{}").setMimeType(
      ContentService.MimeType.JSON,
    );
  }

  return ContentService.createTextOutput(
    "Servicio de confirmaciones activo",
  ).setMimeType(ContentService.MimeType.TEXT);
}
