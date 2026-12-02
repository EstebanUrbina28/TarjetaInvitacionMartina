/*
 * Configura en Apps Script > Configuración del proyecto > Propiedades del script:
 * SPREADSHEET_ID = ID de tu Google Sheet
 * ADMIN_PASSWORD = contraseña larga y única para el panel
 *
 * Ejecuta setup() una vez desde el editor y autoriza los permisos.
 * Implementa como Aplicación web: Ejecutar como tú; acceso: Cualquier usuario.
 * IMPORTANTE: Google puede mostrar una pantalla de autorización según la cuenta/política.
 */

function setup() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');

  if (!id) {
    throw new Error('Define SPREADSHEET_ID en las propiedades del script.');
  }

  const ss = SpreadsheetApp.openById(id);

  let sheet = ss.getSheetByName('Asistencias');

  if (!sheet) {
    sheet = ss.insertSheet('Asistencias');
  }

  // Encabezados actualizados para los menús por asistente
  sheet.getRange(1, 1, 1, 6).setValues([[
    'Fecha y hora',
    'Nombre del invitado',
    'Asistencia',
    'Cantidad de personas',
    'Menús por asistente',
    'Menú infantil por asistente'
  ]]);

  let config = ss.getSheetByName('Configuracion');

  if (!config) {
    config = ss.insertSheet('Configuracion');
  }

  if (config.getLastRow() === 0) {
    config.appendRow(['Campo', 'Valor']);

    const defaults = {
      childName: 'Nombre de la niña',
      message: 'Hoy recibo una bendición que iluminará mi camino.',
      photoUrl: '',
      parents: 'Nombre de los padres',
      godparents: 'Nombre de los padrinos',
      churchPlace: 'Lugar de la ceremonia',
      churchDateTime: 'Fecha y hora por confirmar',
      partyPlace: 'Lugar de recepción',
      partyTime: 'Hora por confirmar',
      eventDate: 'Fecha por confirmar'
    };

    Object.keys(defaults).forEach(key => {
      config.appendRow([key, defaults[key]]);
    });
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'getConfig') {
    return json_(readConfig_());
  }
  return json_({ok:true, message:'Servicio de invitación activo.'});
}
function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.action === 'rsvp') return saveRsvp_(body);
    if (body.action === 'saveConfig') return saveConfig_(body);
    return json_({ok:false,error:'Acción no reconocida.'});
  } catch (err) {
    return json_({ok:false,error:String(err.message || err)});
  }
}

function saveRsvp_(body) {
  const name = String(body.guestName || '').trim();
  const attendance = String(body.attendance || '');
  const people = Number(body.people);

  const menus = Array.isArray(body.menus) ? body.menus : [];
  const menuInfantil = Array.isArray(body.menuInfantil) ? body.menuInfantil : [];

  if (
    !name ||
    !['Sí', 'No'].includes(attendance) ||
    !Number.isInteger(people) ||
    people < 0 ||
    people > 30
  ) {
    return json_({
      ok: false,
      error: 'Datos de confirmación inválidos.'
    });
  }

  if (attendance === 'Sí') {
    if (people < 1 || menus.length !== people || menuInfantil.length !== people) {
      return json_({
        ok: false,
        error: 'La cantidad de menús no coincide con los asistentes.'
      });
    }

    if (
      menus.some(menu => !['Cuy asado', 'Frito pastuso', 'Carne a la plancha'].includes(menu)) ||
      menuInfantil.some(menu => !['Sí', 'No'].includes(menu))
    ) {
      return json_({
        ok: false,
        error: 'Hay una selección de menú inválida.'
      });
    }
  }

  const sheet = getSheet_('Asistencias');

  sheet.appendRow([
    new Date(),
    name,
    attendance,
    attendance === 'No' ? 0 : people,
    JSON.stringify(menus),
    JSON.stringify(menuInfantil)
  ]);

  return json_({ ok: true });
}

function saveConfig_(body) {
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!expected || String(body.password || '') !== expected) return json_({ok:false,error:'Contraseña incorrecta o no configurada.'});
  const allowed = ['childName','message','photoUrl','parents','godparents','churchPlace','churchDateTime','partyPlace','partyTime','eventDate'];
  const values = body.values || {};
  const sheet = getSheet_('Configuracion');
  const rows = sheet.getDataRange().getValues();
  const rowByKey = {};
  rows.slice(1).forEach((r,i)=>rowByKey[String(r[0])]=i+2);
  allowed.forEach(key=>{
    if (Object.prototype.hasOwnProperty.call(values,key)) {
      const row=rowByKey[key];
      if (row) sheet.getRange(row,2).setValue(String(values[key]).slice(0,2000));
      else sheet.appendRow([key,String(values[key]).slice(0,2000)]);
    }
  });
  return json_({ok:true});
}
function readConfig_() {
  const sheet = getSheet_('Configuracion');
  const rows = sheet.getDataRange().getValues();
  const result = {};
  rows.slice(1).forEach(r=>{ if(r[0]) result[String(r[0])] = String(r[1] || ''); });
  return result;
}
function getSheet_(name) {
  const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('SPREADSHEET_ID no está configurado.');
  const sheet=SpreadsheetApp.openById(id).getSheetByName(name);
  if (!sheet) throw new Error('No existe la pestaña '+name+'. Ejecuta setup().');
  return sheet;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
