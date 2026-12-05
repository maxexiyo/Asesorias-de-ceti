document.getElementById('btnSalir').addEventListener('click', Sesion.salir);
Sesion.cargar().then(function (u) {
  document.getElementById('saludo').textContent = 'Hola, ' + u.nombre + ' (' + u.codigo + ').';
  return fetch('/api/citas').then(r => r.json());
}).then(function (d) {
  if (!d || !d.ok) return;
  var conf = d.citas.filter(c => c.estado === 'Confirmada');
  var pend = d.citas.filter(c => c.estado === 'Pendiente' || c.estado === 'Pendiente_Confirmacion');
  var comp = d.citas.filter(c => c.estado === 'Completada');
  document.getElementById('kpiConfirmadas').textContent = conf.length;
  document.getElementById('kpiPendientes').textContent = pend.length;
  document.getElementById('kpiCompletadas').textContent = comp.length;
  if (conf.length > 0) {
    var p = conf[conf.length - 1];
    document.getElementById('boxProxima').hidden = false;
    document.getElementById('txtProxima').textContent = p.materia_nombre + ' con ' + p.asesor_nombre + ' — ' + String(p.fecha).slice(0,10) + ' ' + String(p.hora_inicio).slice(0,5) + ' (' + p.modalidad + ')';
  }
});
