(function () {
  if (!window.BODEGA_MOBILE_READY) return;

  var state = {
    page: "upload", date: window.todayISO(), carrier: "env",
    orders: [], selected: {}, parsed: [], pasteText: "", evidences: [], historyCarrier: "",
    photoData: "", pdf: null, reportFrom: window.todayISO(),
    reportTo: window.todayISO(), reportCarrier: "",
    reportStatus: "", report: null, message: "", error: false, busy: false
  };
  var root = document.getElementById("mobileApp");
  var htmlEscape = window.esc || function (value) {
    return String(value).replace(/[&<>"]/g, function (char) {
      return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[char];
    });
  };

  function render() {
    var pages = [["upload", "Cargar pedidos"], ["manifest", "📷 Subir evidencia"], ["history", "Historial"], ["report", "Excel"]];
    var html = '<header class="m-head"><h1>Bodega · Móvil</h1><div>Pedidos, manifiestos y reportes</div></header>';
    html += '<a class="m-switch" href="?vista=escritorio">🖥 Abrir versión de escritorio</a>';
    html += '<nav class="m-actions m-nav" aria-label="Secciones">';
    html += pages.map(function (page) {
      return '<button class="' + (state.page === page[0] ? "" : "secondary") + '" data-mob-page="' + page[0] + '">' + page[1] + '</button>';
    }).join("") + '</nav>';

    if (state.page === "upload") {
      html += '<section class="m-card"><h2>Cargar pedidos desde WhatsApp</h2>';
      html += '<label for="mDate">Fecha de los pedidos</label><input id="mDate" type="date" value="' + htmlEscape(state.date) + '">';
      html += '<label for="mPaste">Pega aquí los mensajes de WhatsApp</label><textarea id="mPaste" placeholder="Pedido #123&#10;Guía: 0540...&#10;Cadena lazo 4/65">' + htmlEscape(state.pasteText) + '</textarea>';
      html += '<div class="m-actions"><button data-mob-act="parseOrders">Revisar pedidos</button><button class="secondary" data-mob-act="uploadOrders"' + (state.busy || !state.parsed.length ? " disabled" : "") + '>Guardar en la bodega</button></div>';
      if (state.parsed.length) {
        var duplicateGuides = {};
        state.parsed.forEach(function (order) {
          if (order.guia) duplicateGuides[order.guia] = (duplicateGuides[order.guia] || 0) + 1;
        });
        var duplicateCount = Object.keys(duplicateGuides).filter(function (guide) { return duplicateGuides[guide] > 1; }).length;
        html += '<div class="m-preview"><b>' + state.parsed.length + ' pedido(s) detectado(s).</b>';
        if (duplicateCount) html += '<p class="m-status error">Atención: hay ' + duplicateCount + ' guía(s) duplicada(s) en el texto.</p>';
        html += '<ol>' + state.parsed.map(function (order) {
          return '<li>' + htmlEscape((order.kind || "Pedido") + " #" + order.num) + (order.guia ? " · Guía " + htmlEscape(order.guia) : "") + '</li>';
        }).join("") + '</ol></div>';
      }
      html += '</section>';
    } else if (state.page === "manifest") {
      html += '<section class="m-card"><h2>Confirmar despacho y subir evidencia</h2>';
      html += '<p>Selecciona los pedidos de la transportadora, toma una foto de la hoja firmada y guarda la confirmación. La cantidad se calcula con los pedidos seleccionados.</p>';
      html += '<label for="mManifestDate">Fecha de despacho</label><input id="mManifestDate" type="date" value="' + htmlEscape(state.date) + '">';
      html += '<label for="mCarrier">Transportadora</label><select id="mCarrier">' + carrierOptions(state.carrier) + '</select>';
      html += '<div class="m-actions"><button class="secondary" data-mob-act="refreshOrders"' + (state.busy ? " disabled" : "") + '>Actualizar pedidos</button></div>';
      html += '<h3>Foto de la hoja firmada</h3><p>Usa este botón para abrir la cámara y fotografiar el manifiesto firmado.</p>';
      html += '<div class="m-actions"><button data-mob-act="choosePhoto">📷 Tomar foto de la hoja firmada</button></div>';
      html += '<label for="mPhoto">Adjuntar foto</label><input id="mPhoto" type="file" accept="image/*" capture="environment">';
      html += '<small>La evidencia quedará asociada a la fecha, transportadora y pedidos seleccionados.</small>';
      if (state.photoData) html += '<img class="m-photo" src="' + state.photoData + '" alt="Vista previa de la hoja firmada">';
      html += '<div style="margin-top:12px">';
      if (!state.orders.length) html += '<p>No hay pedidos pendientes para esta fecha y transportadora.</p>';
      else {
        var allSelected = state.orders.every(function (order) { return !!state.selected[order.id]; });
        html += '<div class="m-actions"><button class="secondary" data-mob-act="selectAll"' +
          (allSelected || state.busy ? " disabled" : "") + '>Seleccionar todos (' + state.orders.length + ')</button>' +
          '<button class="secondary" data-mob-act="clearSelection"' +
          (!selectedIds().length || state.busy ? " disabled" : "") + '>Quitar selección</button></div>';
      }
      html += state.orders.map(function (order) {
        var products = (order.items || []).map(function (item) {
          var details = [];
          if (item.comboLabel) details.push("componente: " + item.name);
          if (item.spec) details.push(item.spec);
          if (item.g === "H") details.push("HOMBRE");
          else if (item.g === "M") details.push("MUJER");
          return (item.qty > 1 ? item.qty + "x " : "") +
            (item.comboLabel ? item.comboLabel.toUpperCase() : item.name) +
            (details.length ? " — " + details.join(" · ") : "");
        }).join(", ");
        var checked = !!state.selected[order.id];
        return '<label class="m-order"><input type="checkbox" data-mob-id="' + htmlEscape(order.id) + '"' + (checked ? " checked" : "") + '><div><b>' +
          htmlEscape(order.kind + " #" + order.num) + '</b><small>Guía: ' + htmlEscape(order.guia || "Sin guía") +
          '</small><small>' + htmlEscape(products || "Sin detalle de productos") + '</small></div></label>';
      }).join("");
      html += '</div>';
      var selectedCount = selectedIds().length;
      html += '<p>' + selectedCount + ' pedido(s) seleccionado(s).</p>';
      html += '<div class="m-actions"><button data-mob-act="makePdf"' + (!selectedCount || state.busy ? " disabled" : "") + '>Generar PDF del manifiesto</button></div>';
      if (state.pdf) html += '<p>PDF listo: <a class="m-link" href="' + htmlEscape(state.pdf.pdfUrl) + '" target="_blank" rel="noopener">Abrir o descargar manifiesto</a></p>';
      html += '<div class="m-actions"><button data-mob-act="saveManifest"' + (!selectedCount || !state.photoData || state.busy ? " disabled" : "") + '>Guardar despacho y evidencia (' + selectedCount + ' pedidos)</button></div>';
      html += '</section>';
    } else if (state.page === "history") {
      html += '<section class="m-card"><h2>Historial de evidencias</h2>';
      html += '<div class="m-actions"><button data-mob-page="manifest">📷 Subir una nueva evidencia</button></div>';
      html += '<label for="mHistoryDate">Fecha de despacho</label><input id="mHistoryDate" type="date" value="' + htmlEscape(state.date) + '">';
      html += '<label for="mHistoryCarrier">Transportadora</label><select id="mHistoryCarrier"><option value="">Todas</option>' + carrierOptions(state.historyCarrier) + '</select>';
      html += '<div class="m-actions"><button data-mob-act="refreshEvidences"' + (state.busy ? " disabled" : "") + '>Buscar evidencias</button></div>';
      if (!state.evidences.length) html += '<p>No hay evidencias para esos filtros.</p>';
      html += state.evidences.map(function (manifest) {
        var refs = (manifest.orders || []).map(function (order) { return order.kind + " #" + order.num; }).join(", ");
        var carrier = window.CARRIERS[manifest.carrier] ? window.CARRIERS[manifest.carrier].name : manifest.carrier;
        return '<article class="m-order"><div><b>' + htmlEscape(carrier + " · " + manifest.date) + '</b><small>' +
          htmlEscape((manifest.count || (manifest.orders || []).length) + " pedido(s) · " + (refs || "Sin detalle de pedidos")) + '</small>' +
          (manifest.pdfUrl ? '<small><a class="m-link" href="' + htmlEscape(manifest.pdfUrl) + '" target="_blank" rel="noopener">PDF del manifiesto</a></small>' : "") +
          (manifest.photoUrl ? '<small><a class="m-link" href="' + htmlEscape(manifest.photoUrl) + '" target="_blank" rel="noopener">Foto firmada</a></small>' : "") +
          '</div></article>';
      }).join("");
      html += '</section>';
    } else {
      html += '<section class="m-card"><h2>Exportar a Excel</h2>';
      html += '<label for="mFrom">Desde</label><input id="mFrom" type="date" value="' + htmlEscape(state.reportFrom) + '">';
      html += '<label for="mTo">Hasta</label><input id="mTo" type="date" value="' + htmlEscape(state.reportTo) + '">';
      html += '<label for="mReportCarrier">Transportadora</label><select id="mReportCarrier"><option value="">Todas</option>' + carrierOptions(state.reportCarrier) + '</select>';
      html += '<label for="mStatus">Estado</label><select id="mStatus"><option value="">Todos</option>';
      ["Pendiente", "Empacado", "Escaneado", "Entregado a transportadora", "Cancelado"].forEach(function (status) {
        html += '<option value="' + htmlEscape(status) + '"' + (state.reportStatus === status ? " selected" : "") + '>' + htmlEscape(status) + '</option>';
      });
      html += '</select><div class="m-actions"><button data-mob-act="exportReport"' + (state.busy ? " disabled" : "") + '>Generar Excel</button></div>';
      if (state.report) html += '<p>Se exportaron ' + state.report.count + ' pedidos. <a class="m-link" href="https://drive.google.com/uc?export=download&id=' +
        encodeURIComponent(state.report.fileId) + '" target="_blank" rel="noopener">Descargar Excel</a></p>';
      html += '</section>';
    }
    if (state.message) html += '<p class="m-status' + (state.error ? " error" : "") + '" role="status">' + htmlEscape(state.message) + '</p>';
    root.innerHTML = html;
  }

  function carrierOptions(selected) {
    return Object.keys(window.CARRIERS).map(function (key) {
      return '<option value="' + key + '"' + (selected === key ? " selected" : "") + '>' + htmlEscape(window.CARRIERS[key].name) + '</option>';
    }).join("");
  }

  function selectedIds() {
    return Object.keys(state.selected).filter(function (id) { return state.selected[id]; });
  }

  function setMessage(message, error) {
    state.message = message || "";
    state.error = !!error;
    render();
  }

  function get(act, params) {
    var query = Object.keys(params || {}).map(function (key) {
      return encodeURIComponent(key) + "=" + encodeURIComponent(params[key]);
    }).join("&");
    var url = window.S.api + (window.S.api.indexOf("?") >= 0 ? "&" : "?") + "act=" + encodeURIComponent(act) + (query ? "&" + query : "");
    return fetch(url).then(function (response) { return response.json(); }).then(function (data) {
      if (!data || !data.ok) throw new Error((data && data.error) || "Respuesta inválida del servidor");
      return data;
    });
  }

  function post(payload) {
    return fetch(window.S.api, {method: "POST", body: JSON.stringify(payload)})
      .then(function (response) { return response.json(); }).then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "No se pudo guardar");
        return data;
      });
  }

  function loadOrders() {
    state.busy = true; state.selected = {}; state.pdf = null; render();
    get("mobileOrders", {date: state.date, carrier: state.carrier}).then(function (data) {
      state.orders = data.orders || [];
      state.busy = false; state.message = "Pedidos pendientes cargados: " + state.orders.length + ".";
      state.error = false; render();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudieron cargar los pedidos.";
      state.error = true; render();
    });
  }

  function loadEvidences() {
    state.busy = true; render();
    get("evidences", {date: state.date, carrier: state.historyCarrier}).then(function (data) {
      state.evidences = data.evidences || [];
      state.busy = false; state.message = "Evidencias encontradas: " + state.evidences.length + ".";
      state.error = false; render();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudieron consultar las evidencias.";
      state.error = true; render();
    });
  }

  function parseOrdersForUpload() {
    var field = document.getElementById("mPaste");
    state.pasteText = field ? field.value : state.pasteText;
    if (!state.date) { setMessage("Selecciona la fecha de los pedidos.", true); return; }
    state.parsed = window.parseOrders(state.pasteText);
    if (!state.parsed.length) { setMessage("No encontré pedidos. Verifica que el texto incluya Pedido # o DOMICILIO # y su número.", true); return; }
    setMessage("Revisa los pedidos detectados antes de guardarlos.", false);
  }

  function uploadOrders() {
    if (!state.parsed.length) {
      parseOrdersForUpload();
      if (!state.parsed.length) return;
    }
    state.busy = true; render();
    var orders = state.parsed.map(function (order) {
      return {
        kind: order.kind || "Pedido", num: order.num, guia: order.guia || "",
        carrier: window.detectCarrier(order), packed: false, scanned: false,
        items: (order.items || []).map(function (item) {
          return {
            name: item.name, spec: item.spec || "", qty: item.qty || 1, done: false,
            gratis: !!item.gratis, g: item.g || "", mm: item.mm || null,
            size: item.size || "", dim: item.dim || "", combo: !!item.combo,
            comboLabel: item.comboLabel || "", raw: item.raw || "", pareja: !!item.pareja
          };
        })
      };
    });
    post({act: "saveOrders", date: state.date, allowAdd: true, orders: orders}).then(function () {
      state.busy = false; state.parsed = []; state.pasteText = "";
      state.message = "Pedidos guardados y compartidos con la vista de PC.";
      state.error = false; render();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudieron guardar los pedidos.";
      state.error = true; render();
    });
  }

  function makePdf() {
    var ids = selectedIds();
    if (!ids.length) { setMessage("Selecciona al menos un pedido.", true); return; }
    state.busy = true; render();
    post({act: "makeManifestPdf", date: state.date, carrier: state.carrier, orderIds: ids}).then(function (data) {
      state.pdf = data; state.busy = false; state.message = "PDF del manifiesto generado. Ábrelo para imprimirlo.";
      state.error = false; render();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudo generar el PDF.";
      state.error = true; render();
    });
  }

  function compressPhoto(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var image = new Image();
      image.onload = function () {
        var scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        var context = canvas.getContext("2d");
        if (!context) { setMessage("El navegador no pudo preparar la foto.", true); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        state.photoData = canvas.toDataURL("image/jpeg", 0.78);
        state.message = "Foto lista para guardar."; state.error = false; render();
      };
      image.onerror = function () { setMessage("No se pudo abrir la foto seleccionada.", true); };
      image.src = reader.result;
    };
    reader.onerror = function () { setMessage("No se pudo leer la foto del teléfono.", true); };
    reader.readAsDataURL(file);
  }

  function saveManifest() {
    var ids = selectedIds();
    if (!ids.length || !state.photoData) { setMessage("Selecciona pedidos y adjunta la foto firmada.", true); return; }
    state.busy = true; render();
    post({
      act: "saveManifest", date: state.date, carrier: state.carrier, orderIds: ids,
      photoData: state.photoData, pdfId: state.pdf && state.pdf.pdfId || "",
      pdfUrl: state.pdf && state.pdf.pdfUrl || ""
    }).then(function (data) {
      state.photoData = ""; state.pdf = null; state.busy = false;
      state.message = "Entrega confirmada. " + data.manifest.orders + " pedido(s) y su evidencia quedaron registrados.";
      state.error = false; loadOrders();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudo confirmar la entrega.";
      state.error = true; render();
    });
  }

  function exportReport() {
    state.reportFrom = document.getElementById("mFrom").value;
    state.reportTo = document.getElementById("mTo").value;
    state.reportCarrier = document.getElementById("mReportCarrier").value;
    state.reportStatus = document.getElementById("mStatus").value;
    if (state.reportFrom && state.reportTo && state.reportFrom > state.reportTo) {
      setMessage("La fecha Desde no puede ser posterior a Hasta.", true); return;
    }
    state.busy = true; state.report = null; render();
    post({
      act: "exportReport", dateFrom: state.reportFrom, dateTo: state.reportTo,
      carrier: state.reportCarrier, status: state.reportStatus
    }).then(function (data) {
      state.busy = false; state.report = data; state.message = "Excel generado correctamente.";
      state.error = false; render();
    }).catch(function (error) {
      state.busy = false; state.message = error.message || "No se pudo generar el Excel.";
      state.error = true; render();
    });
  }

  root.hidden = false;
  render();
  document.addEventListener("click", function (event) {
    var page = event.target.closest("[data-mob-page]");
    if (page) {
      state.page = page.dataset.mobPage; state.message = ""; render();
      if (state.page === "manifest") loadOrders();
      if (state.page === "history") loadEvidences();
      return;
    }
    var button = event.target.closest("[data-mob-act]");
    if (!button) return;
    var action = button.dataset.mobAct;
    if (action === "parseOrders") parseOrdersForUpload();
    else if (action === "uploadOrders") uploadOrders();
    else if (action === "selectAll") {
      state.orders.forEach(function (order) { state.selected[order.id] = true; });
      render();
    } else if (action === "clearSelection") {
      state.selected = {};
      render();
    }
    else if (action === "choosePhoto") {
      var photoInput = document.getElementById("mPhoto");
      if (photoInput) photoInput.click();
    }
    else if (action === "refreshOrders") loadOrders();
    else if (action === "makePdf") makePdf();
    else if (action === "saveManifest") saveManifest();
    else if (action === "refreshEvidences") loadEvidences();
    else if (action === "exportReport") exportReport();
  });
  document.addEventListener("input", function (event) {
    if (event.target.id === "mPaste") {
      state.pasteText = event.target.value;
      state.parsed = [];
    }
  });
  document.addEventListener("change", function (event) {
    var target = event.target;
    if (target.id === "mDate" || target.id === "mManifestDate" || target.id === "mHistoryDate") {
      state.date = target.value;
      if (target.id === "mManifestDate") { state.photoData = ""; state.pdf = null; loadOrders(); }
      else if (target.id === "mHistoryDate") loadEvidences();
      else render();
    } else if (target.id === "mCarrier") {
      state.carrier = target.value; state.photoData = ""; state.pdf = null; loadOrders();
    } else if (target.id === "mHistoryCarrier") {
      state.historyCarrier = target.value; loadEvidences();
    } else if (target.id === "mPhoto") {
      compressPhoto(target.files && target.files[0]);
    } else if (target.dataset && target.dataset.mobId) {
      state.selected[target.dataset.mobId] = target.checked; render();
    }
  });
})();
