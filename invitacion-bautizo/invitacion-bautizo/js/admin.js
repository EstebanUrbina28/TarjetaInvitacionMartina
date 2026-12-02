document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("adminForm"),
    message = document.getElementById("adminMessage");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cfg = window.APP_CONFIG;
    if (!cfg.appsScriptUrl) {
      message.textContent = "Configura primero appsScriptUrl en js/config.js.";
      return;
    }
    const values = Object.fromEntries(new FormData(form).entries());
    const password = values.adminPassword;
    delete values.adminPassword;
    try {
      const response = await fetch(cfg.appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "saveConfig", password, values }),
      });
      const result = await response.json();
      message.textContent = result.ok
        ? "Cambios guardados correctamente."
        : result.error || "No se pudieron guardar los cambios.";
    } catch (err) {
      message.textContent =
        "No se pudo contactar Apps Script. Verifica la URL y el despliegue.";
    }
  });
});
