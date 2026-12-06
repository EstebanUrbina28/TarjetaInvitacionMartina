document.addEventListener("DOMContentLoaded", async () => {
  // =====================================
  // CONFIGURACIÓN DE LA INVITACIÓN
  // =====================================

  const cfg = window.APP_CONFIG || {
    defaults: {},
    appsScriptUrl: "",
  };

  let data = { ...(cfg.defaults || {}) };

  if (cfg.appsScriptUrl) {
    try {
      const response = await fetch(cfg.appsScriptUrl + "?action=getConfig");

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const responseText = await response.text();

      try {
        const remoteData = JSON.parse(responseText);

        if (remoteData && typeof remoteData === "object") {
          data = { ...data, ...remoteData };
        }
      } catch (parseError) {
        console.warn(
          "La configuración remota no devolvió JSON válido. Se mantienen los valores predeterminados.",
          responseText,
        );
      }
    } catch (error) {
      console.warn("No se pudo cargar la configuración remota.", error);
    }
  }

  const put = (id, value) => {
    const el = document.getElementById(id);

    if (el) {
      el.textContent = String(value ?? "");
    }
  };

  put("childName", data.childName);
  put("message", data.message);
  put("parents", data.parents);
  put("godparents", data.godparents);
  put("churchPlace", data.churchPlace);
  put("churchDateTime", data.churchDateTime);
  put("partyPlace", data.partyPlace);
  put("partyTime", data.partyTime);
  put("partyTimeV2", data.partyTimeV2);
  put("eventDate", data.eventDate);
  put("eventUbi", data.eventUbi);

  const photo = document.getElementById("childPhoto");

  if (photo && data.photoUrl) {
    photo.src = data.photoUrl;
  }

  // =====================================
  // CONTROL DE MÚSICA
  // =====================================

  const music = document.getElementById("backgroundMusic");
  const musicButton = document.getElementById("musicButton");

  if (music) {
    // Reproducir una sola vez
    music.loop = false;

    const musicTime = sessionStorage.getItem("musicTime");
    const musicPlaying = sessionStorage.getItem("musicPlaying");

    // Estado inicial del botón
    if (musicButton) {
      musicButton.textContent = music.paused
        ? "♫"
        : "♫";
    }

    // Actualizar botón cuando comienza la reproducción
    music.addEventListener("play", () => {
      if (musicButton) {
        musicButton.textContent = "♫";
      }
    });

    // Actualizar botón cuando se pausa
    music.addEventListener("pause", () => {
      if (musicButton && !music.ended) {
        musicButton.textContent = "♫";
      }
    });

    // Cuando termina, queda detenida
    music.addEventListener("ended", () => {
      if (musicButton) {
        musicButton.textContent = "♫";
      }
    });

    // Recuperar música de la portada
    if (musicTime !== null) {
      const posicion = Number(musicTime);

      const continuarMusica = async () => {
        if (
          Number.isFinite(posicion) &&
          posicion >= 0 &&
          posicion < music.duration
        ) {
          music.currentTime = posicion;
        }

        // Limpiar datos de transferencia
        sessionStorage.removeItem("musicTime");
        sessionStorage.removeItem("musicPlaying");

        if (musicPlaying === "true") {
          try {
            await music.play();
          } catch (error) {
            console.warn("El navegador bloqueó la continuación de la música.");

            if (musicButton) {
              musicButton.textContent = "♫";
            }
          }
        }
      };

      // Evitar esperar un evento que ya ocurrió
      if (music.readyState >= 1) {
        continuarMusica();
      } else {
        music.addEventListener("loadedmetadata", continuarMusica, {
          once: true,
        });
      }
    }

    // Control manual
    if (musicButton) {
      musicButton.addEventListener("click", async () => {
        if (music.paused) {
          try {
            // Si terminó, volver a comenzar manualmente
            if (music.ended) {
              music.currentTime = 0;
            }

            await music.play();
          } catch (error) {
            console.warn("No se pudo reproducir la música.", error);
          }
        } else {
          music.pause();
        }
      });
    }
  }

  // =====================================
  // FORMULARIO Y MENÚS
  // =====================================

  const peopleInput = document.getElementById("people");
  const menuContainer = document.getElementById("menuContainer");
  const menuSection = document.getElementById("menuSection");

  const form = document.getElementById("rsvpForm");
  const msg = document.getElementById("formMessage");

  const menuOptionsAdulto = [
    { value: "Cuy asado", label: "🐹 1/2 Cuy asado" },
    { value: "Frito pastuso", label: "🍖 Frito pastuso" },
    {
      value: "Carne a la plancha",
      label: "🥩 Carne a la plancha (cerdo, res o pollo)",
    },
  ];

  const menuOptionsInfantil = [
    {
      value: "Alitas de pollo",
      label: "🍗 Alitas BBQ + 🍟 papa a la francesa",
    },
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

    // Conservar selecciones anteriores
    const menusAnteriores = [
      ...menuContainer.querySelectorAll(".guest-menu-item"),
    ].map((item) => ({
      tipo: item.querySelector(".menu-tipo")?.value || "",
      plato: item.querySelector(".guest-menu")?.value || "",
    }));

    menuContainer.innerHTML = "";

    for (let i = 0; i < cantidad; i++) {
      const wrapper = document.createElement("div");
      wrapper.className = "guest-menu-item";

      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = `Asistente ${i + 1}`;

      // Tipo de menú
      const tipoSelect = document.createElement("select");
      tipoSelect.className = "styled-control menu-tipo";
      tipoSelect.name = `menuTipo[${i}]`;
      tipoSelect.required = true;

      tipoSelect.innerHTML = `
        <option value="">Selecciona el tipo de menú</option>
        <option value="Adulto">Menú adulto</option>
        <option value="Infantil">Menú infantil</option>
      `;

      // Selección del plato
      const platoLabel = document.createElement("label");
      platoLabel.className = "field-label";
      platoLabel.textContent = "Selecciona el plato";

      const platoSelect = document.createElement("select");
      platoSelect.className = "styled-control guest-menu";
      platoSelect.name = `menus[${i}]`;
      platoSelect.required = true;

      tipoSelect.value = menusAnteriores[i]?.tipo || "";

      function actualizarPlatos() {
        const tipo = tipoSelect.value;

        platoSelect.innerHTML = `
          <option value="">Selecciona un plato</option>
        `;

        let opciones = [];

        if (tipo === "Adulto") {
          opciones = menuOptionsAdulto;
        } else if (tipo === "Infantil") {
          opciones = menuOptionsInfantil;
        }

        opciones.forEach((option) => {
          const elemento = document.createElement("option");

          elemento.value = option.value;
          elemento.textContent = option.label;

          platoSelect.appendChild(elemento);
        });

        const platoAnterior = menusAnteriores[i]?.plato || "";

        if (opciones.some((option) => option.value === platoAnterior)) {
          platoSelect.value = platoAnterior;
        }
      }

      tipoSelect.addEventListener("change", actualizarPlatos);

      actualizarPlatos();

      wrapper.appendChild(label);
      wrapper.appendChild(tipoSelect);
      wrapper.appendChild(platoLabel);
      wrapper.appendChild(platoSelect);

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

  // Generar menús iniciales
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

    // Tipo de menú
    const menuTipo =
      attendance === "Sí"
        ? [...menuContainer.querySelectorAll(".menu-tipo")].map(
          (select) => select.value,
        )
        : [];

    // Platos
    const menus =
      attendance === "Sí"
        ? [...menuContainer.querySelectorAll(".guest-menu")].map(
          (select) => select.value,
        )
        : [];

    // Validar menús
    if (
      attendance === "Sí" &&
      (menuTipo.some((tipo) => !tipo) || menus.some((menu) => !menu))
    ) {
      msg.textContent =
        "Selecciona el tipo de menú y el plato de cada asistente.";
      return;
    }

    // Payload
    const payload = {
      action: "rsvp",
      guestName: guestName,
      attendance: attendance,
      people: cantidad,
      menuTipo: menuTipo,
      menus: menus,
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
