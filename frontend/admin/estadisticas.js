document.getElementById('btnSalir').addEventListener('click', Sesion.salir);
document.getElementById('btnCsv').addEventListener('click', function () {
  var ini = document.getElementById('fInicio').value;
  var fin = document.getElementById('fFin').value;
  window.location.href = '/api/admin/exportar-csv?inicio=' + encodeURIComponent(ini) + '&fin=' + encodeURIComponent(fin);
});

Sesion.cargar().then(() => fetch('/api/admin/estadisticas')).then(r => r.json()).then(d => {
  if (!d.ok) return;
  document.getElementById('kAlumnos').textContent = d.totales.alumnos_activos;
  document.getElementById('kAsesores').textContent = d.totales.asesores_activos;
  document.getElementById('kCompletadas').textContent = d.totales.citas_completadas;
  document.getElementById('kPendientes').textContent = d.totales.citas_pendientes;

  var graf = document.getElementById('graficaRezago');
  d.rezago.forEach(m => {
    var pct = m.indice_rezago || 0;
    var alerta = Number(m.asesores) === 0 ? ' <b class="sin-asesores">(SIN ASESORES)</b>' : ' (' + m.asesores + ' asesores)';
    var row = document.createElement('div');
    row.className = 'barra-row';
    row.innerHTML = '<div class="barra-info"><span>' + m.clave + ' — ' + m.nombre + alerta + '</span><strong>' + pct + '%</strong></div>' +
      '<div class="barra-bg"><div class="barra-fill"></div></div>';
      row.querySelector('.barra-fill').style.width = Math.min(100, pct) + '%';
    graf.appendChild(row);
  });

  var tbody = document.getElementById('tablaRanking');
  d.rankingAsesores.forEach(a => {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + a.nombre + '</td><td>' + a.correo + '</td><td>' + (a.calificacion_promedio ? Number(a.calificacion_promedio).toFixed(2) + ' ★' : 'Sin dato') + '</td><td>' + a.total_resenas + '</td><td>' + a.sesiones_completadas + '</td>';
    tbody.appendChild(tr);
  });
});
