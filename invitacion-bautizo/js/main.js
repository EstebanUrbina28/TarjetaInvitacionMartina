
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
          responseText
        );
      }

    } catch (error) {
      console.warn("No se pudo cargar la configuración remota.", error);
    }
  }

  // =====================================
  // INSERTAR INFORMACIÓN DE LA INVITACIÓN
  // =====================================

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
      musicButton.textContent = "♫";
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
            console.warn(
              "El navegador bloqueó la continuación de la música."
            );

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
  // FORMULARIO DE CONFIRMACIÓN
  // =====================================

  const peopleInput = document.getElementById("people");
  const form = document.getElementById("rsvpForm");
  const msg = document.getElementById("formMessage");

  const minusPeople = document.getElementById("minusPeople");
  const plusPeople = document.getElementById("plusPeople");

  // Verificar elementos principales
  if (!form || !peopleInput || !msg) {
    console.error(
      "No se encontraron los elementos principales del formulario."
    );
    return;
  }

  // =====================================
  // CANTIDAD DE ASISTENTES
  // =====================================

  if (minusPeople) {

    minusPeople.addEventListener("click", () => {

      peopleInput.value = Math.max(
        0,
        (Number(peopleInput.value) || 0) - 1
      );

    });
  }

  if (plusPeople) {

    plusPeople.addEventListener("click", () => {

      peopleInput.value = Math.min(
        30,
        (Number(peopleInput.value) || 0) + 1
      );

    });
  }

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

    });

  });

  // =====================================
  // ENVIAR CONFIRMACIÓN A GOOGLE SHEETS
  // =====================================

  form.addEventListener("submit", async (e) => {

    // Evitar que el formulario recargue la página
    e.preventDefault();

    if (!cfg.appsScriptUrl) {

      msg.textContent =
        "La confirmación todavía no está conectada. Configura la URL de Google Apps Script.";

      return;
    }

    // Obtener asistencia
    const attendance = form.querySelector(
      'input[name="attendance"]:checked'
    )?.value;

    // Obtener nombre
    const guestNameInput = form.querySelector('[name="guestName"]');

    const guestName = guestNameInput?.value.trim() || "";

    // Obtener cantidad
    let cantidad = Number(peopleInput.value);

    if (attendance === "No") {
      cantidad = 0;
    }

    // =====================================
    // VALIDAR INFORMACIÓN
    // =====================================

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

    // =====================================
    // DATOS PARA GOOGLE SHEETS
    // =====================================

    const payload = {
      action: "rsvp",
      guestName: guestName,
      attendance: attendance,
      people: cantidad,

      // Se conservan las propiedades
      // para mantener compatibilidad con Apps Script.
      menuTipo: [],
      menus: []
    };

    // =====================================
    // ESTADO DEL BOTÓN
    // =====================================

    const button = form.querySelector(".submit-button");

    if (button) {
      button.disabled = true;
      button.textContent = "Enviando...";
    }

    msg.textContent = "";

    // =====================================
    // ENVIAR INFORMACIÓN
    // =====================================

    try {

      await fetch(cfg.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",

        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },

        body: JSON.stringify(payload),
      });

      // =====================================
      // MOSTRAR AGRADECIMIENTO
      // =====================================

      const rsvpContent = document.getElementById("rsvpContent");
      const thankYou = document.getElementById("thankYou");

      if (rsvpContent) {
        rsvpContent.hidden = true;
      }

      if (thankYou) {

        thankYou.hidden = false;

        thankYou.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      }

    } catch (error) {

      console.error(
        "Error al enviar la confirmación:",
        error
      );

      msg.textContent =
        "No fue posible enviar la respuesta. Inténtalo nuevamente.";

    } finally {

      // Restaurar botón
      if (button) {

        button.disabled = false;

        button.innerHTML =
          "<span>✓</span> Confirmar asistencia";

      }

    }

  });

});
  