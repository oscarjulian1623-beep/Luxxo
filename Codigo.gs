/**
 * Pedidos de bodega - Base de datos y API web
 * Pestañas: Catalogo, Alias, Ignorar, Cajas, GuiasPorImprimir, Pedidos, Manifiestos y Evidencias.
 */

var SHEETS = {
  cat: {name: 'Catalogo',      head: ['Producto', 'Medida (grosor/largo)', 'Caja', 'Posicion']},
  ali: {name: 'Alias',         head: ['Nombre en el pedido', 'Producto del catalogo']},
  ign: {name: 'Ignorar',       head: ['Nombre a ignorar']},
  caj: {name: 'Cajas',         head: ['Caja', 'Hileras', 'Columnas']},
  des: {name: 'Despachos',     head: ['Fecha', 'Tipo', 'Pedido', 'Guia', 'Transportadora', 'Estado', 'Prendas']},
  gui: {name: 'GuiasPorImprimir', head: ['ID', 'Fecha', 'Tipo', 'Pedido', 'Guia', 'Estado', 'Creada', 'Copiada', 'Omitida']},
  ord: {name: 'Pedidos', head: ['ID', 'Fecha', 'Tipo', 'Pedido', 'Guia', 'Transportadora', 'Empacado', 'Escaneado', 'Entregado', 'Productos JSON', 'Creado', 'Actualizado', 'Cancelado', 'Motivo de cancelación', 'Cancelado en']},
  man: {name: 'Manifiestos', head: ['ID', 'Fecha', 'Transportadora', 'Pedidos JSON', 'Foto ID', 'Foto URL', 'PDF ID', 'PDF URL', 'Creado']},
  evi: {name: 'Evidencias', head: ['ID', 'Fecha', 'Transportadora', 'Cantidad de pedidos', 'Pedidos JSON', 'Foto ID', 'Foto URL', 'PDF ID', 'PDF URL', 'Creado']},
  res: {name: 'ResumenDiario', head: ['Fecha', 'Total', 'Envia', 'Interrapidisimo', 'Coordinadora', 'Domicilios', 'Otros']},
  ago: {name: 'Agotados',      head: ['Clave', 'Producto', 'Medida']}
};
// Tamaño de cada caja: [hileras, columnas]. Las que no estén aquí se asumen de 4 x 3.
var LAYOUT_ = {
  1: [4, 3], 2: [4, 3], 3: [16, 3], 4: [4, 6], 5: [4, 6],
  101: [1, 1], 102: [1, 1], 103: [1, 1], 104: [1, 1]
};

var SEED = `1|A1|Cadena lazo 4/65|Cadena lazo 4/60
1|A2|Cadena lazo 6/65
1|A3|Cadena lazo rosa 6/65
1|B1|Pulsera lazo 6/20|Pulsera lazo rosa 6/20
1|B2|Cadena lazo 3/45|Pulsera lazo 3/17
1|B3|Cadena lazo 2/45|Pulsera lazo 2/17|Pulsera lazo 3/17
1|C1|Pulsera lazo 4/20
1|C2|Cadena lazo rosa 3/45|Pulsera lazo rosa 3/17
1|C3|Cadena gucci doble 6/65|Pulsera gucci doble 6/20
1|D1|Cadena cartier 6/65|Pulsera cartier 6/20
1|D2|Cadena cubana 6/65|Pulsera cubana 6/20
1|D3|Cadena gucci 6/65|Pulsera gucci 6/20
2|A1|Cadena cubos 3/45|Cadena cubos 3/65
2|A2|Cadena militar 5/65
2|A3|Cadena franco 4/65|Pulsera franco 4/20
2|B1|Cadena clip 3/45|Cadena clip 4/65
2|B2|Cadena militar 3/45|Cadena militar 3/60
2|B3|Cadena franco 3/60
2|C1|Cadena óvalo 3/45|Cadena óvalo 3/65
2|C2|Cadena roma 4/45|Cadena roma 4/65
2|C3|Cadena franco 2.6/45
2|D1|Cadena barbada|Pulsera cubana 3/20|Cadena cubana 3/60
2|D2|Cadena china 5/65|Pulsera china 5/20
2|D3|Cadena cartier 3/60|Pulsera cartier 3/20
3|A1|Dije placa|Dije Roblox
3|A2|Dije cruz letras|Dije cruz grabada
3|A3|Dije cruz|Dije Colombia|Dije caballo
3|B1|Dije rey león
3|B2|Dije león
3|B3|Dije Rolex|Dije Versace
3|C1|Dije cruz plata|Dije cruz cuadro
3|C2|Dije elefante|Dije Colombia número 2|Dije ojo
3|C3|Dije estrella|Dije mano|Dije gladiador
3|D1|Dije cruz 1|Dije cruz 2|Dije cruz 3
3|D2|Dije cruz 4|Dije cruz 5|Dije cruz 6
3|D3|Dije cruz 7|Dije cruz 8|Dije cruz 9
3|E1|Manilla 9B|Manilla 24B|Manilla 11B
3|E2|Manilla 36B|Manilla 16B
3|E3|Manilla 12B|Manilla 16B|Manilla 20B
3|F1|Manilla carril 6|Manilla carril 8
3|F2|Dije cruz 10|Dije cruz 11
3|F3|Camándula grande|Camándula luxo
3|G1|Cadena china 2/45|Cadena china 2/60
3|G2|Cadena Singapur 2/45|Cadena Singapur 2/60
3|G3|Tobillera gucci|Tobillera serpiente|Tobillera lazo
3|H1|Dije corazones|Tobillera mariposa|Tobillera corazones
3|H2|Virgen Guadalupe
3|H3|Camándula mediana|Rosario mediano
3|I1|Cruz egipcia
3|I3|Cadena cherry rosa
3|J2|Cadena corazón
3|J3|Corazón redondo
3|K1|Cadena pareja
3|K2|Cadena árbol de la vida
3|K3|ART41|ART212
3|L1|Arete 34|Arete 55
3|L2|Arete 30|Cadena egipcia 3/40
3|L3|Arete 39|Arete 49
3|M1|Cadena egipcia 8.5/65|Cadena eslabón 8/65|Cadena lazo 8/65
3|N3|Cadena rústica 8/65
3|O2|Cadena trigo San José
3|O3|Cadena grabada 9/65
3|P1|Cadena San Judas trigo
3|P2|Tobillera ojos|Tobillera árbol de la vida
3|P3|Tobillera mariposa|Tobillera latidos|Tobillera mariposa blanca
4|A1|Cadena ancla 5/45|Pulsera ancla 5/17
4|A2|Cadena mariposa|Cadena hilo
4|A3|Cadena cubana 3/45|Pulsera cubana 3/17
4|A4|Pulsera rústica 4/17
4|A5|Cadena rústica 4/45
4|A6|Cadena rústica 4/60|Cadena rústica 4/65
4|B1|Cadena cartier 3/45|Pulsera cartier 3/17
4|B2|Cadena gucci 6/45|Pulsera gucci
4|B3|Cadena ojos 4/45|Pulsera ojos 4/17
4|B4|Pulsera rústica 4/20
4|B5|Cadena rústica 6/65
4|B6|Pulsera rústica 6/20
4|C1|Cadena box 3/45|Pulsera box 3/17
4|C2|Cadena aros 3/45|Pulsera aros 3/17
4|C3|Cadena 141|Cadena 163|Cadena 185
4|C4|Cadena egipcia 6/65
4|C5|Cadena egipcia 3/45|Pulsera egipcia 3/17
4|C6|Pulsera egipcia 6/20
4|D1|Cadena grabada 3/45|Pulsera grabada 3/17
4|D2|Pulsera 102|Pulsera 105|Pulsera 96
4|D3|Pulsera 111 trébol|Pulsera 114|Pulsera 77
4|D4|Cadena diamantada 2/45|Cadena diamantada 3/75
4|D5|Cadena escamas 45|Cadena escamas 65
4|D6|Cadena egipcia rosada 6/65
5|A1|Cadena chinesca 4/45
5|A2|Cadena chinesca premium 3/45|Pulsera chinesca premium 3/17
5|A3|Cadena chinesca premium 6/65|Pulsera chinesca premium 6/20
5|A4|Cadena entrelazada 9/65
5|A5|Cadena entrelazada 6/65
5|A6|Cadena entrelazada 3/45|Cadena entrelazada 4/45
5|B1|Pulsera chinesca 4/17|Pulsera chinesca 4/20
5|B2|Cadena chinesca 4/60
5|B3|Pulsera chinesca 6/20
5|B4|Cadena entrelazada 4/65
5|B5|Pulsera entrelazada 3/17|Pulsera entrelazada 4/17|Pulsera entrelazada 4/20
5|B6|Pulsera entrelazada 6/20
5|C1|Cadena chinesca 6/65
5|C2|Pulsera chinesca 9/20|Cadena chinesca 9/65
5|C4|Cadena venecia 4/65|Pulsera venecia 4/20
5|C5|Cadena venecia 2/45|Pulsera venecia 2/17
5|C6|Cadena serpiente 4/65|Pulsera serpiente 4/20
5|D1|Pulsera grabada 6/20
5|D2|Cadena grabada 6/65
5|D3|Cadena trigo 6/45
5|D4|Cadena cordón 6/60|Pulsera bloque 5/20
5|D5|Pulsera serpiente 6/20|Cadena serpiente 6/60
5|D6|Cadena serpiente 6/65`;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Bodega')
    .addItem('Preparar hoja (primera vez)', 'setup')
    .addItem('Restablecer catalogo inicial', 'resetCatalog')
    .addToUi();
}

/* ---------- Web App (API para la web) ---------- */

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    if (p.act === 'day') return json_(readDay_(p.date));
    if (p.act === 'findGuia') return json_(findGuia_(p.q));
    if (p.act === 'guideQueue') return json_(readGuideQueue_(p.date));
    if (p.act === 'sharedOrders') return json_(readSharedOrders_(p.date));
    if (p.act === 'mobileOrders') return json_(readMobileOrders_(p.date, p.carrier));
    if (p.act === 'manifests') return json_(readManifests_(p.date));
    if (p.act === 'evidences') return json_(readEvidences_(p.date, p.carrier));
    return json_(readAll_());
  } catch (err) {
    return json_({ok: false, error: err.message});
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var act = data.act;
    if (act === 'put') upsertCat_(data.n, data.s || '', data.caja, data.pos);
    else if (act === 'bulk') bulkCat_(data.items || []);
    else if (act === 'rm') removeCat_(data.n, data.s || '');
    else if (act === 'alias') upsertAlias_(data.from, data.to);
    else if (act === 'rmAlias') removeAlias_(data.from);
    else if (act === 'ign') addIgn_(data.name);
    else if (act === 'rmIgn') removeIgn_(data.name);
    else if (act === 'out') addOut_(data.k, data.n, data.s || '');
    else if (act === 'rmOut') removeOut_(data.k);
    else if (act === 'enqueueGuides') enqueueGuides_(data);
    else if (act === 'markGuideCopied') markGuideCopied_(data.id);
    else if (act === 'skipGuide') skipGuide_(data.id);
    else if (act === 'saveOrders') upsertDailyOrders_(data);
    else if (act === 'cancelOrder') return json_(cancelOrder_(data));
    else if (act === 'deleteOrder') return json_(deleteOrder_(data));
    else if (act === 'makeManifestPdf') return json_(makeManifestPdf_(data));
    else if (act === 'saveManifest') return json_(saveManifest_(data));
    else if (act === 'exportReport') return json_(exportReport_(data));
    else if (act === 'closeDay') saveDispatchDay_(data);
    else return json_({ok: false, error: 'Accion no soportada'});
    return json_({ok: true});
  } catch (err) {
    return json_({ok: false, error: err.message});
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readAll_() {
  var catSh = sheet_('cat'), aliSh = sheet_('ali'), ignSh = sheet_('ign'), cajSh = sheet_('caj'), agoSh = sheet_('ago'), resSh = sheet_('res');
  var catalog = [], alias = {}, ign = [], layout = {}, out = [], history = [];

  rowsOf_(catSh, 4).forEach(function (r) {
    var n = String(r[0] || '').trim(), caja = Number(r[2]), pos = String(r[3] || '').trim().toUpperCase();
    if (!n || !caja || !pos) return;
    catalog.push({n: n, s: String(r[1] || '').trim(), caja: caja, pos: pos});
  });

  rowsOf_(aliSh, 2).forEach(function (r) {
    var k = keyN_(r[0]), v = keyN_(r[1]);
    if (k && v) alias[k] = v;
  });

  var seenIgn = {};
  rowsOf_(ignSh, 1).forEach(function (r) {
    var k = keyN_(r[0]);
    if (k && !seenIgn[k]) { seenIgn[k] = 1; ign.push(k); }
  });

  rowsOf_(cajSh, 3).forEach(function (r) {
    var c = Number(r[0]), h = Number(r[1]), col = Number(r[2]);
    if (c > 0 && h > 0 && col > 0) layout[c] = {r: h, c: col};
  });

  var seenOut = {};
  rowsOf_(agoSh, 3).forEach(function (r) {
    var k = String(r[0] || '').trim(), n = String(r[1] || '').trim(), s = String(r[2] || '').trim();
    if (k && !seenOut[k]) { seenOut[k] = 1; out.push({k: k, n: n || k, s: s}); }
  });

  var resRows = rowsOf_(resSh, 7);
  for (var i = resRows.length - 1; i >= 0 && history.length < 20; i--) {
    var rr = resRows[i];
    if (!rr[0]) continue;
    history.push({
      date: String(rr[0]).trim(),
      total: Number(rr[1]) || 0,
      envia: Number(rr[2]) || 0,
      inter: Number(rr[3]) || 0,
      coord: Number(rr[4]) || 0,
      dom: Number(rr[5]) || 0,
      other: Number(rr[6]) || 0
    });
  }

  return {ok: true, catalog: catalog, alias: alias, ign: ign, layout: layout, out: out, history: history};
}

function readDay_(dateStr) {
  var d = String(dateStr || '').trim(), orders = [];
  if (!d) return {ok: true, date: '', orders: []};
  rowsOf_(sheet_('des'), 7).forEach(function (r) {
    if (String(r[0] || '').trim() !== d) return;
    if (isDeletedOrder_(orderId_(r[0], r[1], r[2], r[3]))) return;
    orders.push({kind: r[1], num: r[2], guia: r[3], carrier: r[4], status: r[5], items: r[6]});
  });
  return {ok: true, date: d, orders: orders};
}

function findGuia_(q) {
  var s = keyN_(q || ''), res = [];
  if (!s) return {ok: true, matches: []};
  var rows = rowsOf_(sheet_('des'), 7);
  for (var i = rows.length - 1; i >= 0 && res.length < 30; i--) {
    var r = rows[i];
    if (isDeletedOrder_(orderId_(r[0], r[1], r[2], r[3]))) continue;
    var hay = keyN_(r[2] + ' ' + r[3] + ' ' + r[6]);
    if (hay.indexOf(s) >= 0) {
      res.push({date: r[0], kind: r[1], num: r[2], guia: r[3], carrier: r[4], status: r[5], items: r[6]});
    }
  }
  return {ok: true, matches: res};
}

function readGuideQueue_(dateStr) {
  var d = String(dateStr || '').trim(), guides = [], handedOff = {};
  if (!d) return {ok: true, date: '', guides: []};
  rowsOf_(sheet_('ord'), 15).forEach(function (r) {
    if (String(r[1] || '').trim() === d && bool_(r[8])) handedOff[String(r[0] || '')] = true;
  });
  rowsOf_(sheet_('gui'), 9).forEach(function (r) {
    if (String(r[1] || '').trim() !== d) return;
    if (isDeletedOrder_(String(r[0] || ''))) return;
    if (handedOff[String(r[0] || '')]) return;
    guides.push({
      id: String(r[0] || ''),
      date: String(r[1] || ''),
      kind: String(r[2] || 'Pedido'),
      num: String(r[3] || ''),
      guia: String(r[4] || ''),
      status: String(r[5] || 'pending'),
      createdAt: String(r[6] || ''),
      copiedAt: String(r[7] || ''),
      skippedAt: String(r[8] || '')
    });
  });
  return {ok: true, date: d, guides: guides};
}

function enqueueGuides_(data) {
  var dateStr = String((data && data.date) || '').trim();
  if (!dateStr) throw new Error('Falta la fecha de la cola de guias');
  var sh = sheet_('gui'), rows = rowsOf_(sh, 9), existing = {}, cancelledOrders = {}, additions = [];
  rows.forEach(function (r) { if (r[0]) existing[String(r[0])] = true; });
  rowsOf_(sheet_('ord'), 15).forEach(function (r) {
    if (bool_(r[12])) cancelledOrders[String(r[0] || '')] = true;
  });
  (data.items || []).forEach(function (item) {
    var kind = String(item.kind || 'Pedido').trim();
    var num = String(item.num || '').trim();
    var guide = String(item.guia || '').replace(/\s+/g, '').trim();
    if (!num || !guide) return;
    var id = [dateStr, kind, num, guide].join('|');
    if (isDeletedOrder_(id) || cancelledOrders[id]) return;
    if (existing[id]) return;
    existing[id] = true;
    additions.push([id, dateStr, kind, num, guide, 'pending', new Date().toISOString(), '', '']);
  });
  if (!additions.length) return;
  var start = sh.getLastRow() + 1;
  sh.getRange(start, 1, additions.length, 9).setNumberFormat('@');
  sh.getRange(start, 1, additions.length, 9).setValues(additions);
}

function markGuideCopied_(id) {
  var guideId = String(id || '').trim();
  if (!guideId) throw new Error('Falta el identificador de la guia');
  var sh = sheet_('gui'), rows = rowsOf_(sh, 9);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '') !== guideId) continue;
    if (String(rows[i][5] || '') === 'copied') return;
    if (String(rows[i][5] || '') === 'skipped') throw new Error('La guia ya fue omitida de la cola');
    sh.getRange(i + 2, 6, 1, 4).setNumberFormat('@').setValues([['copied', rows[i][6], new Date().toISOString(), '']]);
    return;
  }
  throw new Error('No se encontro la guia en la cola');
}

function skipGuide_(id) {
  var guideId = String(id || '').trim();
  if (!guideId) throw new Error('Falta el identificador de la guia');
  var sh = sheet_('gui'), rows = rowsOf_(sh, 9);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '') !== guideId) continue;
    if (String(rows[i][5] || '') !== 'pending') return;
    sh.getRange(i + 2, 6, 1, 4).setNumberFormat('@').setValues([['skipped', rows[i][6], '', new Date().toISOString()]]);
    return;
  }
  if (isDeletedOrder_(guideId)) return;
  throw new Error('No se encontro la guia en la cola');
}

function orderId_(dateStr, kind, num, guide) {
  return [dateStr, kind, num, String(guide || '').replace(/\s+/g, '')].join('|');
}

function deletedOrderPropertyKey_(id) {
  return 'deletedOrder:' + Utilities.base64EncodeWebSafe(Utilities.newBlob(String(id || '')).getBytes());
}

function isDeletedOrder_(id) {
  return !!PropertiesService.getScriptProperties().getProperty(deletedOrderPropertyKey_(id));
}

function rememberDeletedOrder_(id) {
  PropertiesService.getScriptProperties().setProperty(deletedOrderPropertyKey_(id), String(id || ''));
}

function deletedOrderIdsForDate_(dateStr) {
  var properties = PropertiesService.getScriptProperties().getProperties(), prefix = String(dateStr || '') + '|', ids = [];
  Object.keys(properties).forEach(function (key) {
    if (key.indexOf('deletedOrder:') !== 0) return;
    var id = String(properties[key] || '');
    if (id.indexOf(prefix) === 0) ids.push(id);
  });
  return ids;
}

function validDate_(value) {
  var d = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  var parsed = new Date(d + 'T00:00:00Z');
  return !isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === d;
}

function bool_(value) {
  return value === true || String(value || '').toLowerCase() === 'true' || String(value || '') === '1';
}

function parseItems_(value) {
  if (!value) return [];
  try {
    var items = JSON.parse(value);
    return Array.isArray(items) ? items : [];
  } catch (err) {
    throw new Error('No se pudo leer el detalle de productos de un pedido');
  }
}

function normalizeOrderItems_(items) {
  return (Array.isArray(items) ? items : []).map(function (item) {
    return {
      name: String(item.name || item.n || '').trim(),
      spec: String(item.spec || item.s || '').trim(),
      qty: Math.max(1, Number(item.qty) || 1),
      done: bool_(item.done),
      gratis: !!item.gratis,
      g: item.g === 'H' || item.g === 'M' ? item.g : '',
      mm: Number(item.mm) || null,
      size: String(item.size || '').trim(),
      dim: String(item.dim || '').trim(),
      combo: !!item.combo,
      comboLabel: String(item.comboLabel || '').trim(),
      raw: String(item.raw || '').trim(),
      pareja: !!item.pareja
    };
  }).filter(function (item) { return item.name; });
}

function mergeOrderItems_(oldItems, newItems) {
  var doneByKey = {};
  oldItems.forEach(function (item) {
    var key = String(item.name || '') + '|' + String(item.spec || '') + '|' + (Number(item.qty) || 1);
    if (item.done) doneByKey[key] = true;
  });
  return newItems.map(function (item) {
    var key = String(item.name || '') + '|' + String(item.spec || '') + '|' + (Number(item.qty) || 1);
    item.done = !!item.done || !!doneByKey[key];
    return item;
  });
}

function upsertDailyOrders_(data) {
  var dateStr = String((data && data.date) || '').trim();
  var orders = (data && data.orders) || [];
  if (!validDate_(dateStr)) throw new Error('La fecha de los pedidos no es válida');
  if (!Array.isArray(orders) || orders.length > 500) throw new Error('La carga de pedidos no es valida');
  var allowAdd = !!(data && data.allowAdd === true);
  var sh = sheet_('ord'), rows = rowsOf_(sh, 15), rowById = {}, updates = [], additions = [], tombstonedRows = [];
  rows.forEach(function (r, i) {
    if (String(r[1] || '').trim() === dateStr && isDeletedOrder_(String(r[0] || ''))) tombstonedRows.push(i + 2);
  });
  tombstonedRows.sort(function (a, b) { return b - a; }).forEach(function (row) { sh.deleteRow(row); });
  if (tombstonedRows.length) rows = rowsOf_(sh, 15);
  rows.forEach(function (r, i) { if (r[0]) rowById[String(r[0])] = {row: i + 2, data: r}; });
  var now = new Date().toISOString();
  orders.forEach(function (order) {
    var kind = String(order.kind || 'Pedido').trim();
    var num = String(order.num || '').trim();
    var guide = String(order.guia || '').replace(/\s+/g, '').trim();
    if (!num) return;
    var id = orderId_(dateStr, kind, num, guide);
    if (isDeletedOrder_(id)) return;
    var existing = rowById[id], items = normalizeOrderItems_(order.items);
    var createdAt = now, handedOff = false, oldPacked = false, oldScanned = false;
    var cancelled = bool_(order.cancelled), cancelReason = String(order.cancelReason || '').trim(), cancelledAt = String(order.cancelledAt || '');
    if (existing) {
      var old = existing.data;
      createdAt = String(old[10] || now);
      handedOff = bool_(old[8]);
      oldPacked = bool_(old[6]);
      oldScanned = bool_(old[7]);
      cancelled = bool_(old[12]) || cancelled;
      cancelReason = String(old[13] || cancelReason);
      cancelledAt = String(old[14] || cancelledAt);
      items = mergeOrderItems_(parseItems_(old[9]), items);
    }
    var packed = oldPacked || bool_(order.packed) || items.length > 0 && items.every(function (item) { return item.done; });
    var scanned = oldScanned || bool_(order.scanned);
    var row = [
      id, dateStr, kind, num, guide,
      String(order.carrier || '').trim(),
      packed, scanned, handedOff,
      JSON.stringify(items), createdAt, now, cancelled, cancelReason, cancelledAt
    ];
    if (existing) {
      if (existing.addition) {
        existing.data = row;
        existing.values = row;
      } else {
        updates.push({row: existing.row, values: row});
        existing.data = row;
      }
    } else {
      if (!allowAdd) return;
      var pending = {row: sh.getLastRow() + additions.length + 1, data: row, values: row, addition: true};
      additions.push(pending);
      rowById[id] = pending;
    }
  });
  updates.forEach(function (update) {
    sh.getRange(update.row, 1, 1, 15).setNumberFormat('@').setValues([update.values]);
  });
  if (additions.length) {
    var start = sh.getLastRow() + 1;
    sh.getRange(start, 1, additions.length, 15).setNumberFormat('@').setValues(additions.map(function (item) { return item.values; }));
  }
}

function findOrderRow_(id) {
  var rows = rowsOf_(sheet_('ord'), 15);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '') === id) return {row: i + 2, data: rows[i]};
  }
  return null;
}

function cancelOrder_(data) {
  var id = String((data && data.id) || '').trim(), found = findOrderRow_(id);
  if (!id || !found) throw new Error('No se encontró el pedido para cancelar');
  if (isDeletedOrder_(id)) throw new Error('Este pedido fue eliminado definitivamente');
  if (bool_(found.data[12])) return {ok: true, id: id, cancelled: true};

  var reasonType = String((data && data.reasonType) || ''), detail = String((data && data.detail) || '').trim();
  var reason;
  if (reasonType === 'customer') reason = 'Cliente no quiso recibir';
  else if (reasonType === 'other' && detail) reason = 'Otro problema: ' + detail.substring(0, 200);
  else throw new Error('Selecciona el motivo de cancelación y describe el problema');
  var now = new Date().toISOString(), row = found.data;
  sheet_('ord').getRange(found.row, 13, 1, 3).setNumberFormat('@').setValues([[true, reason, now]]);

  var dateStr = String(row[1] || ''), kind = String(row[2] || 'Pedido'), num = String(row[3] || '');
  var guide = String(row[4] || ''), carrier = String(row[5] || '');
  var desSh = sheet_('des'), desRows = rowsOf_(desSh, 7);
  desRows.forEach(function (dispatchRow, i) {
    if (orderId_(dispatchRow[0], dispatchRow[1], dispatchRow[2], dispatchRow[3]) !== id) return;
    desSh.getRange(i + 2, 6).setNumberFormat('@').setValue('Cancelado · ' + reason);
  });
  skipPendingGuideForOrder_(dateStr, kind, num, guide);
  return {ok: true, id: id, cancelled: true, reason: reason};
}

function skipPendingGuideForOrder_(dateStr, kind, num, guide) {
  var guideId = orderId_(dateStr, kind, num, guide), sh = sheet_('gui'), rows = rowsOf_(sh, 9);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '') !== guideId || String(rows[i][5] || '') !== 'pending') continue;
    sh.getRange(i + 2, 6, 1, 4).setNumberFormat('@').setValues([[
      'skipped', rows[i][6], rows[i][7], new Date().toISOString()
    ]]);
  }
}

function adjustDailySummary_(dateStr, carrier, amount) {
  var columns = {env: 3, int: 4, coo: 5, dom: 6, other: 7}, carrierColumn = columns[carrier];
  if (!carrierColumn || amount < 1) return;
  var sh = sheet_('res'), rows = rowsOf_(sh, 7);
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0] || '') !== dateStr) continue;
    var total = Math.max(0, (Number(rows[i][1]) || 0) - amount);
    var carrierCount = Math.max(0, (Number(rows[i][carrierColumn - 1]) || 0) - amount);
    if (!total) sh.deleteRow(i + 2);
    else {
      rows[i][1] = total;
      rows[i][carrierColumn - 1] = carrierCount;
      sh.getRange(i + 2, 1, 1, 7).setValues([rows[i]]);
    }
  }
}

function removeOrderReferences_(sheetKey, columns, id, orderColumn, countColumn, photoColumn, pdfColumn) {
  var sh = sheet_(sheetKey), rows = rowsOf_(sh, columns), removeRows = [], assets = [];
  rows.forEach(function (r, i) {
    var refs = JSON.parse(String(r[orderColumn - 1] || '[]'));
    var remaining = refs.filter(function (ref) { return String(ref.id || '') !== id; });
    if (remaining.length === refs.length) return;
    if (!remaining.length) {
      removeRows.push(i + 2);
      [r[photoColumn - 1], r[pdfColumn - 1]].forEach(function (fileId) {
        if (fileId) assets.push(String(fileId));
      });
      return;
    }
    if (countColumn) sh.getRange(i + 2, countColumn, 1, 1).setValue(remaining.length);
    sh.getRange(i + 2, orderColumn, 1, 1).setNumberFormat('@').setValue(JSON.stringify(remaining));
  });
  removeRows.sort(function (a, b) { return b - a; }).forEach(function (row) { sh.deleteRow(row); });
  return assets;
}

function driveFileIsReferenced_(fileId) {
  var manRows = rowsOf_(sheet_('man'), 9), evidenceRows = rowsOf_(sheet_('evi'), 10);
  return manRows.some(function (r) { return String(r[4] || '') === fileId || String(r[6] || '') === fileId; }) ||
    evidenceRows.some(function (r) { return String(r[5] || '') === fileId || String(r[7] || '') === fileId; });
}

function deleteOrder_(data) {
  var id = String((data && data.id) || '').trim(), dateStr = String((data && data.date) || '').trim();
  var kind = String((data && data.kind) || 'Pedido').trim(), num = String((data && data.num) || '').trim();
  var guide = String((data && data.guia) || '').replace(/\s+/g, '').trim();
  if (!id || !validDate_(dateStr) || !num || orderId_(dateStr, kind, num, guide) !== id) {
    throw new Error('No se pudo validar el pedido que quieres eliminar');
  }
  var found = findOrderRow_(id);
  if (found) {
    dateStr = String(found.data[1] || dateStr);
    kind = String(found.data[2] || kind);
    num = String(found.data[3] || num);
    guide = String(found.data[4] || guide);
  }

  var desSh = sheet_('des'), desRows = rowsOf_(desSh, 7), dispatchMatches = [];
  desRows.forEach(function (r, i) {
    if (orderId_(r[0], r[1], r[2], r[3]) === id) dispatchMatches.push(i + 2);
  });
  dispatchMatches.sort(function (a, b) { return b - a; }).forEach(function (row) { desSh.deleteRow(row); });

  var guideSh = sheet_('gui'), guideRows = rowsOf_(guideSh, 9), guideMatches = [];
  guideRows.forEach(function (r, i) { if (String(r[0] || '') === id) guideMatches.push(i + 2); });
  guideMatches.sort(function (a, b) { return b - a; }).forEach(function (row) { guideSh.deleteRow(row); });

  var assets = removeOrderReferences_('man', 9, id, 4, 0, 5, 7)
    .concat(removeOrderReferences_('evi', 10, id, 5, 4, 6, 8));
  if (found) sheet_('ord').deleteRow(found.row);
  if (dispatchMatches.length) adjustDailySummary_(dateStr, String(found && found.data[5] || data.carrier || ''), dispatchMatches.length);

  var warnings = [], uniqueAssets = {};
  assets.forEach(function (fileId) {
    if (uniqueAssets[fileId] || driveFileIsReferenced_(fileId)) return;
    uniqueAssets[fileId] = true;
    try { DriveApp.getFileById(fileId).setTrashed(true); }
    catch (err) { warnings.push('No se pudo enviar a la papelera el archivo de Drive ' + fileId + ': ' + err.message); }
  });
  rememberDeletedOrder_(id);
  return {ok: true, id: id, deleted: true, warnings: warnings};
}

function readSharedOrders_(dateStr) {
  var d = String(dateStr || '').trim(), orders = [], closedIds = [];
  if (!d) return {ok: true, date: '', orders: [], closedIds: []};
  rowsOf_(sheet_('ord'), 15).forEach(function (r) {
    if (String(r[1] || '').trim() !== d) return;
    if (isDeletedOrder_(String(r[0] || ''))) return;
    if (bool_(r[8])) {
      closedIds.push(String(r[0] || ''));
      return;
    }
    orders.push({
      id: String(r[0] || ''),
      date: String(r[1] || ''),
      kind: String(r[2] || 'Pedido'),
      num: String(r[3] || ''),
      guia: String(r[4] || ''),
      carrier: String(r[5] || ''),
      packed: bool_(r[6]),
      scanned: bool_(r[7]),
      handedOff: bool_(r[8]),
      items: parseItems_(r[9]),
      createdAt: String(r[10] || ''),
      updatedAt: String(r[11] || ''),
      cancelled: bool_(r[12]),
      cancelReason: String(r[13] || ''),
      cancelledAt: String(r[14] || '')
    });
  });
  return {ok: true, date: d, orders: orders, deletedIds: deletedOrderIdsForDate_(d), closedIds: closedIds};
}

function readMobileOrders_(dateStr, carrier) {
  var result = readSharedOrders_(dateStr), wanted = String(carrier || '').trim();
  result.orders = result.orders.filter(function (order) {
    return (!wanted || order.carrier === wanted) && !order.handedOff && !order.cancelled;
  }).map(function (order) {
    return {
      id: order.id, date: order.date, kind: order.kind, num: order.num,
      guia: order.guia, carrier: order.carrier, packed: order.packed,
      scanned: order.scanned, items: order.items.map(function (item) {
        return {
          name: item.name, spec: item.spec, qty: item.qty, g: item.g,
          mm: item.mm, size: item.size, dim: item.dim, gratis: item.gratis,
          combo: item.combo, comboLabel: item.comboLabel
        };
      })
    };
  });
  return result;
}

function readManifests_(dateStr) {
  var d = String(dateStr || '').trim(), manifests = [];
  rowsOf_(sheet_('man'), 9).forEach(function (r) {
    if (d && String(r[1] || '').trim() !== d) return;
    var orders = JSON.parse(String(r[3] || '[]'));
    manifests.push({
      id: String(r[0] || ''), date: String(r[1] || ''),
      carrier: String(r[2] || ''), orders: orders, count: orders.length,
      photoUrl: String(r[5] || ''), pdfUrl: String(r[7] || ''),
      createdAt: String(r[8] || '')
    });
  });
  return {ok: true, date: d, manifests: manifests};
}

function readEvidences_(dateStr, carrier) {
  var d = String(dateStr || '').trim(), wanted = String(carrier || '').trim(), evidences = [], seen = {};
  function addEvidence(id, date, manifestCarrier, count, ordersValue, photoUrl, pdfUrl, createdAt) {
    if (d && date !== d || wanted && manifestCarrier !== wanted || seen[id]) return;
    var orders = JSON.parse(ordersValue || '[]');
    seen[id] = true;
    evidences.push({
      id: id, date: date, carrier: manifestCarrier,
      count: Number(count) || orders.length, orders: orders,
      photoUrl: photoUrl, pdfUrl: pdfUrl, createdAt: createdAt
    });
  }
  rowsOf_(sheet_('evi'), 10).forEach(function (r) {
    addEvidence(
      String(r[0] || ''), String(r[1] || '').trim(), String(r[2] || '').trim(),
      r[3], String(r[4] || ''), String(r[6] || ''), String(r[8] || ''), String(r[9] || '')
    );
  });
  rowsOf_(sheet_('man'), 9).forEach(function (r) {
    addEvidence(
      String(r[0] || ''), String(r[1] || '').trim(), String(r[2] || '').trim(),
      '', String(r[3] || ''), String(r[5] || ''), String(r[7] || ''), String(r[8] || '')
    );
  });
  return {ok: true, date: d, carrier: wanted, evidences: evidences};
}

function getManifestFolder_() {
  var name = 'Manifiestos LUXXO';
  var folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}

function selectedOrders_(dateStr, carrier, ids) {
  if (!validDate_(dateStr)) throw new Error('La fecha del manifiesto no es válida');
  if (!CARRIERS_[carrier]) throw new Error('La transportadora seleccionada no es válida');
  var wanted = {};
  ids.forEach(function (id) { wanted[String(id)] = true; });
  var matching = readSharedOrders_(dateStr).orders.filter(function (order) {
    return wanted[order.id] && order.carrier === carrier && !order.cancelled;
  });
  if (!ids.length || matching.length !== ids.length) throw new Error('Algunos pedidos ya no coinciden con la fecha o transportadora seleccionada');
  return matching;
}

function carrierName_(key) {
  return ({env: 'Envía', int: 'Interrapidísimo', coo: 'Coordinadora', dom: 'Domicilios', other: 'Por clasificar'})[key] || String(key || 'Sin clasificar');
}

var CARRIERS_ = {env: true, int: true, coo: true, dom: true, other: true};

function makeManifestPdf_(data) {
  var dateStr = String((data && data.date) || '').trim();
  var carrier = String((data && data.carrier) || '').trim();
  var ids = data && data.orderIds;
  if (!dateStr || !carrier || !Array.isArray(ids)) throw new Error('Faltan fecha, transportadora o pedidos');
  if (ids.length > 200) throw new Error('Un manifiesto no puede incluir más de 200 pedidos');
  var orders = selectedOrders_(dateStr, carrier, ids);
  if (orders.some(function (order) { return order.handedOff; })) throw new Error('Uno o más pedidos ya fueron entregados a la transportadora');
  var title = 'Manifiesto ' + carrierName_(carrier) + ' ' + dateStr;
  var doc = DocumentApp.create(title), body = doc.getBody();
  body.appendParagraph('LUXXO JOYERÍA').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('Manifiesto de despacho').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph('Fecha: ' + dateStr + '    Transportadora: ' + carrierName_(carrier));
  body.appendParagraph('Paquetes: ' + orders.length);
  var table = [['Pedido', 'Guía', 'Productos']];
  orders.forEach(function (order) {
    var products = order.items.map(function (item) {
      return (item.qty > 1 ? item.qty + 'x ' : '') + item.name + (item.spec ? ' ' + item.spec : '');
    }).join(', ');
    table.push([order.kind + ' #' + order.num, order.guia || '-', products || '-']);
  });
  body.appendTable(table);
  body.appendParagraph('Firma de recibido: ____________________________________');
  body.appendParagraph('Fecha y hora de entrega: ______________________________');
  doc.saveAndClose();
  var docFile = DriveApp.getFileById(doc.getId()), pdfFile;
  try {
    var blob = docFile.getAs(MimeType.PDF).setName(title + '.pdf');
    pdfFile = getManifestFolder_().createFile(blob);
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    if (pdfFile) pdfFile.setTrashed(true);
    throw err;
  } finally {
    docFile.setTrashed(true);
  }
  return {ok: true, pdfId: pdfFile.getId(), pdfUrl: pdfFile.getUrl()};
}

function saveManifest_(data) {
  var dateStr = String((data && data.date) || '').trim();
  var carrier = String((data && data.carrier) || '').trim();
  var ids = data && data.orderIds;
  var imageData = String((data && data.photoData) || '');
  if (!validDate_(dateStr) || !carrier || !Array.isArray(ids) || !ids.length) throw new Error('Selecciona una fecha válida, una transportadora y al menos un pedido');
  if (!/^data:image\/(?:jpeg|png|webp);base64,/i.test(imageData)) throw new Error('La foto debe ser JPEG, PNG o WebP');
  if (ids.length > 200) throw new Error('Un manifiesto no puede incluir más de 200 pedidos');
  if (imageData.length > 7000000) throw new Error('La foto supera el límite de tamaño permitido');
  var orders = selectedOrders_(dateStr, carrier, ids);
  if (orders.some(function (order) { return order.handedOff; })) throw new Error('Uno o más pedidos ya fueron entregados a la transportadora');
  var encoded = imageData.substring(imageData.indexOf(',') + 1);
  var bytes = Utilities.base64Decode(encoded);
  if (bytes.length > 5000000) throw new Error('La foto supera el límite de 5 MB; vuelve a tomarla con menor resolución');
  var mime = imageData.substring(5, imageData.indexOf(';'));
  var manifestId = Utilities.getUuid();
  var fileName = 'Manifiesto-' + carrier + '-' + dateStr + '-' + manifestId.substring(0, 8) + '.' + (mime === 'image/png' ? 'png' : 'jpg');
  var folder = getManifestFolder_(), photoFile = folder.createFile(Utilities.newBlob(bytes, mime, fileName));
  var statusRows = [], manifestRow = 0, evidenceRow = 0;
  try {
    photoFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var sh = sheet_('ord'), rows = rowsOf_(sh, 12), selected = {};
    ids.forEach(function (id) { selected[String(id)] = true; });
    var found = 0;
    rows.forEach(function (r, i) {
      if (!selected[String(r[0] || '')]) return;
      if (String(r[1] || '') !== dateStr || String(r[5] || '') !== carrier || bool_(r[8])) {
        throw new Error('Un pedido cambió mientras se guardaba el manifiesto; actualiza la lista e inténtalo otra vez');
      }
      found++;
      statusRows.push({row: i + 2, values: r.slice(6, 12)});
    });
    if (found !== ids.length) throw new Error('No se encontraron todos los pedidos del manifiesto');
    statusRows.forEach(function (statusRow) {
      var items = parseItems_(statusRow.values[3]);
      items.forEach(function (item) { item.done = true; });
      sh.getRange(statusRow.row, 7, 1, 6).setNumberFormat('@').setValues([[
        true, true, true, JSON.stringify(items), statusRow.values[4], new Date().toISOString()
      ]]);
    });
    var orderRefs = orders.map(function (order) {
      return {id: order.id, kind: order.kind, num: order.num, guia: order.guia};
    });
    var pdfId = String((data && data.pdfId) || ''), pdfUrl = String((data && data.pdfUrl) || '');
    var manifestSh = sheet_('man'), row = manifestSh.getLastRow() + 1;
    manifestRow = row;
    manifestSh.getRange(row, 1, 1, 9).setNumberFormat('@').setValues([[
      manifestId, dateStr, carrier, JSON.stringify(orderRefs), photoFile.getId(),
      photoFile.getUrl(), pdfId, pdfUrl, new Date().toISOString()
    ]]);
    var evidenceSh = sheet_('evi');
    evidenceRow = evidenceSh.getLastRow() + 1;
    evidenceSh.getRange(evidenceRow, 1, 1, 10).setNumberFormat('@').setValues([[
      manifestId, dateStr, carrier, orderRefs.length, JSON.stringify(orderRefs),
      photoFile.getId(), photoFile.getUrl(), pdfId, pdfUrl, new Date().toISOString()
    ]]);
  } catch (err) {
    var rollbackError = null;
    try { if (evidenceRow) sheet_('evi').deleteRow(evidenceRow); } catch (evidenceRestoreErr) { rollbackError = evidenceRestoreErr; }
    try { if (manifestRow) sheet_('man').deleteRow(manifestRow); } catch (manifestRestoreErr) { rollbackError = manifestRestoreErr; }
    statusRows.forEach(function (statusRow) {
      try {
        var sh = sheet_('ord');
        sh.getRange(statusRow.row, 7, 1, 6).setNumberFormat('@').setValues([statusRow.values]);
      } catch (restoreErr) {
        rollbackError = restoreErr;
      }
    });
    photoFile.setTrashed(true);
    if (rollbackError) throw new Error(err.message + '; además, falló la reversión del estado: ' + rollbackError.message);
    throw err;
  }
  return {ok: true, manifest: {id: manifestId, date: dateStr, carrier: carrier, orders: orders.length, photoUrl: photoFile.getUrl()}};
}

function reportOrders_() {
  var all = [], seen = {};
  rowsOf_(sheet_('ord'), 15).forEach(function (r) {
    var order = {
      id: String(r[0] || ''), date: String(r[1] || ''), kind: String(r[2] || 'Pedido'),
      num: String(r[3] || ''), guia: String(r[4] || ''), carrier: String(r[5] || ''),
      packed: bool_(r[6]), scanned: bool_(r[7]), handedOff: bool_(r[8]),
      items: parseItems_(r[9]), cancelled: bool_(r[12]), cancelReason: String(r[13] || '')
    };
    if (!order.date || !order.num) return;
    if (isDeletedOrder_(order.id)) return;
    seen[order.id] = true;
    all.push(order);
  });
  rowsOf_(sheet_('des'), 7).forEach(function (r) {
    var dateStr = String(r[0] || ''), kind = String(r[1] || 'Pedido'), num = String(r[2] || ''), guide = String(r[3] || '');
    var id = orderId_(dateStr, kind, num, guide);
    if (!dateStr || !num || seen[id] || isDeletedOrder_(id)) return;
    var status = String(r[5] || '');
    all.push({
      id: id, date: dateStr, kind: kind, num: num, guia: guide,
      carrier: String(r[4] || ''),
      packed: status === 'Empacado' || status === 'Confirmado',
      scanned: status === 'Confirmado', handedOff: false,
      items: [{name: String(r[6] || ''), spec: '', qty: 1, done: status === 'Empacado' || status === 'Confirmado'}],
      cancelled: status.indexOf('Cancelado') === 0, cancelReason: status.indexOf('Cancelado') === 0 ? status : ''
    });
    seen[id] = true;
  });
  return all;
}

function orderReportStatus_(order) {
  if (order.cancelled) return 'Cancelado';
  if (order.handedOff) return 'Entregado a transportadora';
  if (order.scanned) return 'Escaneado';
  if (order.packed) return 'Empacado';
  return 'Pendiente';
}

function exportReport_(data) {
  var dateFrom = String((data && data.dateFrom) || '').trim();
  var dateTo = String((data && data.dateTo) || '').trim();
  var carrier = String((data && data.carrier) || '').trim();
  var status = String((data && data.status) || '').trim();
  if (dateFrom && !validDate_(dateFrom) || dateTo && !validDate_(dateTo)) throw new Error('El rango de fechas no es válido');
  if (dateFrom && dateTo && dateFrom > dateTo) throw new Error('La fecha inicial no puede ser posterior a la fecha final');
  if (carrier && !CARRIERS_[carrier]) throw new Error('La transportadora seleccionada no es válida');
  if (status && ['Pendiente', 'Empacado', 'Escaneado', 'Entregado a transportadora', 'Cancelado'].indexOf(status) < 0) throw new Error('El estado seleccionado no es válido');
  var orders = reportOrders_().filter(function (order) {
    var label = orderReportStatus_(order);
    return (!dateFrom || order.date >= dateFrom) && (!dateTo || order.date <= dateTo) &&
      (!carrier || order.carrier === carrier) && (!status || label === status);
  }).sort(function (a, b) { return a.date.localeCompare(b.date) || a.num.localeCompare(b.num, undefined, {numeric: true}); });
  var reportName = 'Reporte LUXXO ' + (dateFrom || 'inicio') + ' a ' + (dateTo || 'hoy');
  var book = SpreadsheetApp.create(reportName);
  var orderSheet = book.getSheets()[0], itemSheet = book.insertSheet('Productos');
  orderSheet.setName('Pedidos');
  var orderRows = [['Fecha', 'Tipo', 'Pedido', 'Guia', 'Transportadora', 'Estado', 'Motivo de cancelación', 'Escaneado', 'Entregado', 'Productos']];
  var itemRows = [['Fecha', 'Tipo', 'Pedido', 'Guia', 'Transportadora', 'Producto', 'Medida', 'Género', 'Combo', 'Cantidad', 'Procesado']];
  orders.forEach(function (order) {
    var summary = order.items.map(function (item) {
      return (item.qty > 1 ? item.qty + 'x ' : '') + item.name + (item.spec ? ' ' + item.spec : '');
    }).join(', ');
    orderRows.push([order.date, order.kind, order.num, order.guia, carrierName_(order.carrier), orderReportStatus_(order), order.cancelReason || '', order.scanned ? 'Sí' : 'No', order.handedOff ? 'Sí' : 'No', summary]);
    order.items.forEach(function (item) {
      itemRows.push([
        order.date, order.kind, order.num, order.guia, carrierName_(order.carrier),
        item.name, item.spec || '', item.g === 'H' ? 'Hombre' : item.g === 'M' ? 'Mujer' : '',
        item.comboLabel || '', Number(item.qty) || 1, item.done ? 'Sí' : 'No'
      ]);
    });
  });
  orderSheet.getRange(1, 1, orderRows.length, orderRows[0].length).setValues(orderRows);
  itemSheet.getRange(1, 1, itemRows.length, itemRows[0].length).setValues(itemRows);
  orderSheet.setFrozenRows(1);
  itemSheet.setFrozenRows(1);
  var token = ScriptApp.getOAuthToken();
  var response;
  try {
    response = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + book.getId() + '/export?format=xlsx', {
      headers: {Authorization: 'Bearer ' + token},
      muteHttpExceptions: true
    });
  } finally {
    DriveApp.getFileById(book.getId()).setTrashed(true);
  }
  if (response.getResponseCode() !== 200) throw new Error('No se pudo generar el archivo Excel (' + response.getResponseCode() + ')');
  var file = getManifestFolder_().createFile(response.getBlob().setName(reportName + '.xlsx'));
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    file.setTrashed(true);
    throw err;
  }
  return {ok: true, fileId: file.getId(), url: file.getUrl(), count: orders.length};
}

function rowsOf_(sh, cols) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, cols).getDisplayValues();
}

function upsertCat_(n, s, caja, pos) {
  var sh = sheet_('cat'), name = String(n || '').trim(), spec = String(s || '').trim();
  var k = keyN_(name), p = String(pos || '').trim().toUpperCase(), c = Number(caja);
  if (!name || !c || !p) return;
  var rows = rowsOf_(sh, 4);
  for (var i = 0; i < rows.length; i++) {
    if (keyN_(rows[i][0]) === k && String(rows[i][1] || '').trim() === spec) {
      var rng = sh.getRange(i + 2, 1, 1, 4);
      sh.getRange(i + 2, 1, 1, 2).setNumberFormat('@');
      sh.getRange(i + 2, 4, 1, 1).setNumberFormat('@');
      rng.setValues([[name, spec, c, p]]);
      return;
    }
  }
  var next = sh.getLastRow() + 1;
  sh.getRange(next, 1, 1, 2).setNumberFormat('@');
  sh.getRange(next, 4, 1, 1).setNumberFormat('@');
  sh.getRange(next, 1, 1, 4).setValues([[name, spec, c, p]]);
}

function bulkCat_(items) {
  if (!items.length) return;
  var sh = sheet_('cat'), rows = rowsOf_(sh, 4), idx = {};
  for (var i = 0; i < rows.length; i++) {
    idx[keyN_(rows[i][0]) + '|' + String(rows[i][1] || '').trim()] = i;
  }
  items.forEach(function (it) {
    var name = String(it.n || '').trim(), spec = String(it.s || '').trim();
    var c = Number(it.caja), p = String(it.pos || '').trim().toUpperCase();
    if (!name || !c || !p) return;
    var key = keyN_(name) + '|' + spec;
    if (key in idx) rows[idx[key]] = [name, spec, c, p];
    else { idx[key] = rows.length; rows.push([name, spec, c, p]); }
  });
  if (!rows.length) return;
  sh.getRange(2, 1, rows.length, 2).setNumberFormat('@');
  sh.getRange(2, 3, rows.length, 1).setNumberFormat('General');
  sh.getRange(2, 4, rows.length, 1).setNumberFormat('@');
  sh.getRange(2, 1, rows.length, 4).setValues(rows);
}

function removeCat_(n, s) {
  var sh = sheet_('cat'), rows = rowsOf_(sh, 4), k = keyN_(n), spec = String(s || '').trim();
  for (var i = rows.length - 1; i >= 0; i--) {
    if (keyN_(rows[i][0]) === k && String(rows[i][1] || '').trim() === spec) sh.deleteRow(i + 2);
  }
}

function upsertAlias_(from, to) {
  var sh = sheet_('ali'), kf = keyN_(from), kt = keyN_(to);
  if (!kf || !kt) return;
  var rows = rowsOf_(sh, 2);
  for (var i = 0; i < rows.length; i++) {
    if (keyN_(rows[i][0]) === kf) {
      sh.getRange(i + 2, 1, 1, 2).setNumberFormat('@').setValues([[kf, kt]]);
      return;
    }
  }
  sh.getRange(sh.getLastRow() + 1, 1, 1, 2).setNumberFormat('@').setValues([[kf, kt]]);
}

function removeAlias_(from) {
  var sh = sheet_('ali'), rows = rowsOf_(sh, 2), kf = keyN_(from);
  for (var i = rows.length - 1; i >= 0; i--) {
    if (keyN_(rows[i][0]) === kf) sh.deleteRow(i + 2);
  }
}

function addIgn_(name) {
  var sh = sheet_('ign'), k = keyN_(name);
  if (!k) return;
  var rows = rowsOf_(sh, 1);
  for (var i = 0; i < rows.length; i++) {
    if (keyN_(rows[i][0]) === k) return;
  }
  sh.getRange(sh.getLastRow() + 1, 1, 1, 1).setNumberFormat('@').setValues([[k]]);
}

function removeIgn_(name) {
  var sh = sheet_('ign'), rows = rowsOf_(sh, 1), k = keyN_(name);
  for (var i = rows.length - 1; i >= 0; i--) {
    if (keyN_(rows[i][0]) === k) sh.deleteRow(i + 2);
  }
}

function addOut_(k, n, s) {
  var sh = sheet_('ago'), key = String(k || '').trim();
  if (!key) return;
  var rows = rowsOf_(sh, 3);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim() === key) return;
  }
  sh.getRange(sh.getLastRow() + 1, 1, 1, 3).setNumberFormat('@').setValues([[key, String(n || '').trim(), String(s || '').trim()]]);
}

function removeOut_(k) {
  var sh = sheet_('ago'), rows = rowsOf_(sh, 3), key = String(k || '').trim();
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0] || '').trim() === key) sh.deleteRow(i + 2);
  }
}

function saveDispatchDay_(data) {
  var dateStr = String((data && data.date) || '').trim();
  if (!dateStr) dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'America/Bogota', 'yyyy-MM-dd');
  var orders = (data && data.orders) || [];
  if (!validDate_(dateStr)) throw new Error('La fecha del cierre no es válida');
  if (!Array.isArray(orders) || orders.length > 500) throw new Error('La lista de pedidos del cierre no es válida');
  var desSh = sheet_('des'), oldDispatches = rowsOf_(desSh, 7), seenDispatchIds = {}, duplicateRows = [];
  oldDispatches.forEach(function (row, index) {
    if (String(row[0] || '').trim() !== dateStr) return;
    var id = orderId_(dateStr, row[1], row[2], row[3]);
    if (seenDispatchIds[id]) duplicateRows.push(index + 2);
    else seenDispatchIds[id] = true;
  });
  duplicateRows.sort(function (a, b) { return b - a; }).forEach(function (row) { desSh.deleteRow(row); });

  var incomingById = {};
  orders.forEach(function (o) {
    var num = String(o.num || '').trim();
    if (!num) return;
    var kind = String(o.kind || 'Pedido'), guide = String(o.guia || '');
    incomingById[orderId_(dateStr, kind, num, guide)] = [
      dateStr,
      kind,
      num,
      guide,
      String(o.carrier || ''),
      String(o.status || ''),
      String(o.items || '')
    ];
  });
  var dispatchById = {};
  rowsOf_(desSh, 7).forEach(function (row, index) {
    if (String(row[0] || '').trim() === dateStr) {
      dispatchById[orderId_(dateStr, row[1], row[2], row[3])] = index + 2;
    }
  });
  var additions = [];
  Object.keys(incomingById).forEach(function (id) {
    var row = incomingById[id], existingRow = dispatchById[id];
    if (existingRow) desSh.getRange(existingRow, 1, 1, 7).setNumberFormat('@').setValues([row]);
    else additions.push(row);
  });
  if (additions.length) {
    var start = desSh.getLastRow() + 1;
    desSh.getRange(start, 1, additions.length, 7).setNumberFormat('@').setValues(additions);
  }

  var orderSheet = sheet_('ord'), orderRows = rowsOf_(orderSheet, 15), orderRowsById = {};
  orderRows.forEach(function (row, index) {
    if (String(row[1] || '').trim() === dateStr) orderRowsById[String(row[0] || '')] = index + 2;
  });
  Object.keys(incomingById).forEach(function (id) {
    if (orderRowsById[id]) orderSheet.getRange(orderRowsById[id], 9).setNumberFormat('@').setValue(true);
  });

  var finalDispatches = rowsOf_(desSh, 7).filter(function (row) {
    return String(row[0] || '').trim() === dateStr;
  });
  var countableDispatches = finalDispatches.filter(function (row) {
    return keyN_(row[5] || '').indexOf('cancelado') !== 0;
  });
  var counts = {total: countableDispatches.length, envia: 0, inter: 0, coord: 0, dom: 0, other: 0};
  countableDispatches.forEach(function (row) {
    var carrier = keyN_(row[4] || '');
    if (carrier === 'envia') counts.envia++;
    else if (carrier === 'interrapidisimo') counts.inter++;
    else if (carrier === 'coordinadora') counts.coord++;
    else if (carrier === 'domicilios') counts.dom++;
    else counts.other++;
  });

  var resSh = sheet_('res'), oldSummaries = rowsOf_(resSh, 7), summaryRows = [];
  oldSummaries.forEach(function (row, index) {
    if (String(row[0] || '').trim() === dateStr) summaryRows.push(index + 2);
  });
  summaryRows.sort(function (a, b) { return a - b; });
  var summary = [[
    dateStr,
    counts.total,
    counts.envia,
    counts.inter,
    counts.coord,
    counts.dom,
    counts.other
  ]];
  if (summaryRows.length) {
    var summaryRow = summaryRows.shift();
    resSh.getRange(summaryRow, 1, 1, 1).setNumberFormat('@');
    resSh.getRange(summaryRow, 2, 1, 6).setNumberFormat('General');
    resSh.getRange(summaryRow, 1, 1, 7).setValues(summary);
    summaryRows.sort(function (a, b) { return b - a; }).forEach(function (row) { resSh.deleteRow(row); });
  } else {
    var rNext = resSh.getLastRow() + 1;
    resSh.getRange(rNext, 1, 1, 1).setNumberFormat('@');
    resSh.getRange(rNext, 2, 1, 6).setNumberFormat('General');
    resSh.getRange(rNext, 1, 1, 7).setValues(summary);
  }
}

/* ---------- Preparación de la hoja ---------- */

function setup() {
  seedAll_();
  sheet_('evi');
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ['Hoja 1', 'Hoja1', 'Sheet1'].forEach(function (n) {
    var s = ss.getSheetByName(n);
    if (s && ss.getSheets().length > 1 && s.getLastRow() === 0) ss.deleteSheet(s);
  });
  ss.toast('Hojas de bodega listas, incluida la cola compartida de guias.', 'Bodega', 5);
}

function resetCatalog() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.alert('Restablecer catalogo', 'Esto borra el catalogo actual y vuelve al inicial. ¿Seguro?', ui.ButtonSet.YES_NO);
  if (r !== ui.Button.YES) return;
  var sh = sheet_('cat');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 4).clearContent();
  seedAll_();
}

function seedAll_() {
  Object.keys(SHEETS).forEach(function (k) { sheet_(k); });
  var cat = sheet_('cat');
  if (cat.getLastRow() < 2) {
    var rows = seedRows_();
    cat.getRange(2, 1, rows.length, 4).setValues(rows);
  }
  var caj = sheet_('caj');
  if (caj.getLastRow() < 2) {
    var r2 = [];
    for (var i = 1; i <= 10; i++) { var d = LAYOUT_[i] || [4, 3]; r2.push([i, d[0], d[1]]); }
    [101, 102, 103, 104].forEach(function (n) { r2.push([n, 1, 1]); });
    caj.getRange(2, 1, r2.length, 3).setValues(r2);
  }
}

function sheet_(k) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), d = SHEETS[k], sh = ss.getSheetByName(d.name);
  if (!sh) sh = ss.insertSheet(d.name);
  if (sh.getLastRow() === 0) {
    // Formato texto ANTES de escribir, para que 6/20 no se convierta en fecha
    sh.getRange(1, 1, sh.getMaxRows(), d.head.length).setNumberFormat('@');
    if (k === 'cat' || k === 'caj') sh.getRange(1, 3, sh.getMaxRows(), 1).setNumberFormat('General');
    if (k === 'caj') sh.getRange(1, 2, sh.getMaxRows(), 2).setNumberFormat('General');
    if (k === 'res') sh.getRange(1, 2, sh.getMaxRows(), 6).setNumberFormat('General');
    sh.getRange(1, 1, 1, d.head.length).setValues([d.head]).setFontWeight('bold').setBackground('#f3e3bf');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 260);
    if (d.head.length > 1) sh.setColumnWidth(2, 200);
  }
  if (k === 'gui' && sh.getLastRow() > 0 && sh.getRange(1, 9).getDisplayValue() !== d.head[8]) {
    sh.getRange(1, 9).setNumberFormat('@').setValue(d.head[8]).setFontWeight('bold').setBackground('#f3e3bf');
  }
  if (k === 'ord' && sh.getLastRow() > 0) {
    var orderHeaders = sh.getRange(1, 13, 1, 3).getDisplayValues()[0];
    if (JSON.stringify(orderHeaders) !== JSON.stringify(d.head.slice(12))) {
      sh.getRange(1, 13, 1, 3).setNumberFormat('@').setValues([d.head.slice(12)]).setFontWeight('bold').setBackground('#f3e3bf');
    }
  }
  return sh;
}

/* ---------- Utilidades ---------- */

function keyN_(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim().replace(/#\s*(\d+)/g, '$1').replace(/(\d)\s+([a-z])\b/g, '$1$2');
}

function parseProduct_(line) {
  var m = line.match(/^(.*?)\s+(\d+(?:[.,]\d+)?\s*\/\s*\d+(?:[.,]\d+)?)\s*$/);
  if (m) return {name: m[1].trim(), spec: m[2].replace(/\s/g, '').replace(/,/g, '.')};
  return {name: line.trim(), spec: ''};
}

function seedRows_() {
  var seen = {}, rows = [];
  SEED.split('\n').forEach(function (l) {
    var p = l.split('|');
    p.slice(2).forEach(function (t) {
      var pr = parseProduct_(t), k = keyN_(pr.name) + '|' + pr.spec;
      if (seen[k]) return;
      seen[k] = 1;
      rows.push([pr.name, pr.spec, Number(p[0]), p[1]]);
    });
  });
  return rows;
}
