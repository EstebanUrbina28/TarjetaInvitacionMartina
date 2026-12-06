function doGet(e) {

  if (e && e.parameter && e.parameter.action === "getConfig") {

    return ContentService
      .createTextOutput(JSON.stringify({}))
      .setMimeType(ContentService.MimeType.JSON);

  }

  return ContentService
    .createTextOutput(JSON.stringify({
      status: "Servicio de confirmaciones activo"
    }))
    .setMimeType(ContentService.MimeType.JSON);

}