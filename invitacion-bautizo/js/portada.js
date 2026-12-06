
document.addEventListener("DOMContentLoaded", () => {

  const sceneOne = document.getElementById("sceneOne");
  const sceneTwo = document.getElementById("sceneTwo");

  const music = document.getElementById("backgroundMusic");
  const musicButton = document.getElementById("musicButton");

  const welcomeScreen = document.getElementById("welcomeScreen");
  const startButton = document.getElementById("startInvitation");

  // DURACIÓN DE CADA PORTADA
  const tiempoPrimera = 6000;
  const tiempoSegunda = 18000;

  // VERIFICAR ELEMENTOS
  if (!sceneOne || !sceneTwo || !welcomeScreen || !startButton) {
    console.error("Faltan elementos de la portada.");
    return;
  }

  // ESTADO INICIAL
  sceneOne.classList.remove("active");
  sceneTwo.classList.remove("active");

  let invitacionIniciada = false;

  // CONFIGURAR MÚSICA
  if (music) {
    music.volume = 0.35;
    music.loop = false;
  }

  // INICIAR INVITACIÓN
  startButton.addEventListener("click", async () => {

    if (invitacionIniciada) return;

    invitacionIniciada = true;
    startButton.disabled = true;

    // INICIAR MÚSICA
    if (music) {
      try {
        await music.play();

        if (musicButton) {
          musicButton.textContent = "♫ Música activada";
        }

      } catch (error) {
        console.warn("No se pudo iniciar la música:", error);
      }
    }

    // OCULTAR BIENVENIDA
    welcomeScreen.classList.add("hide");

    // PRIMERA ESCENA
    sceneOne.classList.add("active");

    // SEGUNDA ESCENA
    setTimeout(() => {

      sceneOne.classList.remove("active");
      sceneTwo.classList.add("active");

    }, tiempoPrimera);

    // REDIRECCIÓN A INDEX.HTML
    setTimeout(() => {

      // GUARDAR POSICIÓN DE LA MÚSICA
      if (music) {
        sessionStorage.setItem(
          "musicTime",
          String(music.currentTime)
        );

        sessionStorage.setItem(
          "musicPlaying",
          String(!music.paused)
        );
      }

      // ABRIR INVITACIÓN
      window.location.href = "index.html";

    }, tiempoPrimera + tiempoSegunda);

  });

  // CONTROL MANUAL DE MÚSICA
  if (music && musicButton) {

    music.addEventListener("ended", () => {
      musicButton.textContent = "♫ Reproducir música";
    });

    musicButton.addEventListener("click", async () => {

      if (music.paused) {

        try {

          if (music.ended) {
            music.currentTime = 0;
          }

          await music.play();
          musicButton.textContent = "♫ Música activada";

        } catch (error) {
          console.warn("No se pudo reproducir la música:", error);
        }

      } else {

        music.pause();
        musicButton.textContent = "♫ Activar música";

      }

    });

  }

});
