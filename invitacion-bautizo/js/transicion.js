document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // ELEMENTOS DEL DOM
  // ==========================================

  const welcomeScreen = document.getElementById("welcomeScreen");

  const startInvitation = document.getElementById("startInvitation");

  const sceneOne = document.getElementById("sceneOne");

  const sceneTwo = document.getElementById("sceneTwo");

  const invitationContent = document.getElementById("invitationContent");

  const music = document.getElementById("backgroundMusic");

  const musicButton = document.getElementById("musicButton");

  // ==========================================
  // VALIDACIÓN DE ELEMENTOS
  // ==========================================

  if (
    !welcomeScreen ||
    !startInvitation ||
    !sceneOne ||
    !sceneTwo ||
    !invitationContent ||
    !music ||
    !musicButton
  ) {
    console.error(
      "Error: No se encontraron todos los elementos necesarios para la transición.",
    );
    return;
  }

  // ==========================================
  // CONFIGURACIÓN DE TIEMPOS
  // ==========================================

  const tiempoPrimera = 6000;

  const tiempoSegunda = 18000;

  // ==========================================
  // ESTADO DE LA PRESENTACIÓN
  // ==========================================

  let presentacionIniciada = false;

  let transicionFinalizada = false;

  // ==========================================
  // CONTROL DE MÚSICA
  // ==========================================

  // ==========================================
  // CONTROL DE MÚSICA
  // ==========================================

  music.loop = true;
  music.volume = 1;

  function actualizarBotonMusica() {
    const reproduciendo = !music.paused;

    musicButton.textContent = reproduciendo ? "♫" : "■";
  }

  async function reproducirMusica() {
    try {
      await music.play();
      actualizarBotonMusica();
    } catch (error) {
      console.warn("Error al reproducir música:", error);
      actualizarBotonMusica();
    }
  }

  function pausarMusica() {
    music.pause();
    actualizarBotonMusica();
  }

  musicButton.type = "button";

  musicButton.addEventListener("click", () => {
    if (music.paused) {
      reproducirMusica();
    } else {
      pausarMusica();
    }
  });

  music.addEventListener("play", actualizarBotonMusica);
  music.addEventListener("pause", actualizarBotonMusica);

  actualizarBotonMusica();

  async function reproducirMusica() {
    try {
      await music.play();

      actualizarBotonMusica();
    } catch (error) {
      console.warn("No fue posible reproducir la música:", error);

      actualizarBotonMusica();
    }
  }

  function pausarMusica() {
    music.pause();

    actualizarBotonMusica();
  }

  musicButton.addEventListener("click", async () => {
    if (music.paused) {
      await reproducirMusica();
    } else {
      pausarMusica();
    }
  });

  music.addEventListener("play", actualizarBotonMusica);

  music.addEventListener("pause", actualizarBotonMusica);

  // ==========================================
  // MOSTRAR PRIMERA ESCENA
  // ==========================================

  function mostrarPrimeraEscena() {
    sceneOne.classList.add("active");

    sceneTwo.classList.remove("active");
  }

  // ==========================================
  // MOSTRAR SEGUNDA ESCENA
  // ==========================================

  function mostrarSegundaEscena() {
    sceneOne.classList.remove("active");

    sceneTwo.classList.add("active");
  }

  // ==========================================
  // MOSTRAR INVITACIÓN COMPLETA
  // ==========================================

  function mostrarInvitacionCompleta() {
    if (transicionFinalizada) {
      return;
    }

    transicionFinalizada = true;
    // Mostrar invitación

    // Ocultar portada
    welcomeScreen.hidden = true;

    // Ocultar presentación
    document.querySelector(".presentation").style.display = "none";

    // Mostrar invitación
    invitationContent.hidden = false;

    // Lanzar juegos pirotécnicos
    lanzarPirotecnia();

    // Cambiar estado de la página
    document.body.classList.add("invitation-open");

    // Comenzar desde el principio de la invitación
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

    // Mantener la música activa
    actualizarBotonMusica();
  }

  // ==========================================
  // INICIAR PRESENTACIÓN
  // ==========================================

  async function iniciarPresentacion() {
    if (presentacionIniciada) {
      return;
    }

    presentacionIniciada = true;

    startInvitation.disabled = true;

    // Iniciar música mediante la interacción del usuario
    await reproducirMusica();

    // Ocultar bienvenida
    welcomeScreen.classList.add("hide");

    // Mostrar primera escena
    mostrarPrimeraEscena();

    // Mostrar segunda escena después de 6 segundos
    window.setTimeout(() => {
      mostrarSegundaEscena();
    }, tiempoPrimera);

    // Pirotecnia 5 segundos antes de terminar la segunda escena
    window.setTimeout(
      () => {
        lanzarPirotecnia();
      },
      tiempoPrimera + tiempoSegunda - 5000,
    );

    // Mostrar invitación después de los 18 segundos
    window.setTimeout(() => {
      mostrarInvitacionCompleta();
    }, tiempoPrimera + tiempoSegunda);
  }

  // ==========================================
  // EVENTO DEL BOTÓN DE BIENVENIDA
  // ==========================================

startInvitation.addEventListener("click", () => {
    if (presentacionIniciada) return;

    startInvitation.disabled = true;
    startInvitation.classList.add("opening");

    setTimeout(() => {
        iniciarPresentacion();
    }, 2200);
});

  // ==========================================
  // ESTADO INICIAL
  // ==========================================

  mostrarPrimeraEscena();

  invitationContent.hidden = true;

  actualizarBotonMusica();
});

// ==========================================
// ANIMACIÓN DE JUEGOS PIROTÉCNICOS
// ==========================================

function lanzarPirotecnia() {
  const canvas = document.getElementById("fireworksCanvas");
  const ctx = canvas.getContext("2d");

  let particulas = [];
  let animacionActiva = true;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colores = [
    "#D4AF37",
    "#F5D98B",
    "#C0C0C0",
    "#E5C76B",
    "#A8A8A8",
    "#FFFFFF",
  ];

  function crearExplosion(x, y) {
    const cantidad = 65;

    for (let i = 0; i < cantidad; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const velocidad = Math.random() * 4 + 1;

      particulas.push({
        x,
        y,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad,
        vida: 100,
        tamano: Math.random() * 3 + 1,
        color: colores[Math.floor(Math.random() * colores.length)],
      });
    }
  }

  function animar() {
    if (!animacionActiva) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particulas.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;

      p.vy += 0.025;
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.vida--;

      ctx.globalAlpha = p.vida / 100;
      ctx.fillStyle = p.color;
      ctx.beginPath();

      ctx.arc(p.x, p.y, p.tamano, 0, Math.PI * 2);

      ctx.fill();

      if (p.vida <= 0) {
        particulas.splice(index, 1);
      }
    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(animar);
  }

  // Explosiones iniciales
  crearExplosion(canvas.width * 0.25, canvas.height * 0.35);
  crearExplosion(canvas.width * 0.75, canvas.height * 0.3);
  crearExplosion(canvas.width * 0.5, canvas.height * 0.2);

  animar();

  // Nuevas explosiones
  const intervalo = setInterval(() => {
    crearExplosion(
      Math.random() * canvas.width,
      Math.random() * (canvas.height * 0.55),
    );
  }, 450);

  // Finalizar después de 5 segundos
  setTimeout(() => {
    clearInterval(intervalo);

    setTimeout(() => {
      animacionActiva = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 2500);
  }, 5000);
}
