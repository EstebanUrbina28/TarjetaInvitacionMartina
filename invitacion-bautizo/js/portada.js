document.addEventListener("DOMContentLoaded", () => {

    const sceneOne = document.getElementById("sceneOne");
    const sceneTwo = document.getElementById("sceneTwo");

    const music = document.getElementById("backgroundMusic");
    const musicButton = document.getElementById("musicButton");

    // DURACIÓN DE CADA PORTADA
    const tiempoPrimera = 6000;
    const tiempoSegunda = 10000;

    // VERIFICAR ESCENAS
    if (!sceneOne || !sceneTwo) {
        console.error("No se encontraron las escenas de la portada.");
        return;
    }

    // ESTADO INICIAL
    sceneOne.classList.add("active");
    sceneTwo.classList.remove("active");

    // MÚSICA
    if (music && musicButton) {

        music.volume = 0.35;

        music.play()
            .then(() => {
                musicButton.textContent = "♫ Música activada";
            })
            .catch(() => {
                musicButton.textContent = "♫ Activar música";
            });

        musicButton.addEventListener("click", async () => {

            if (music.paused) {

                try {
                    await music.play();
                    musicButton.textContent = "♫ Música activada";
                } catch (error) {
                    musicButton.textContent = "No se pudo reproducir";
                }

            } else {

                music.pause();
                musicButton.textContent = "♫ Activar música";

            }

        });
    }

    // TRANSICIÓN A LA SEGUNDA PORTADA
    setTimeout(() => {

        sceneOne.classList.remove("active");
        sceneTwo.classList.add("active");

    }, tiempoPrimera);

    // REDIRECCIÓN A LA INVITACIÓN
    setTimeout(() => {

        window.location.href = "index.html";

    }, tiempoPrimera + tiempoSegunda);

});