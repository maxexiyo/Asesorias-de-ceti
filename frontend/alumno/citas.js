document.getElementById('btnSalir').addEventListener('click', Sesion.salir);
var todas = [];
var vista = 'activas';

document.getElementById('tabActivas').onclick = function () { vista = 'activas'; this.classList.add('activa'); document.getElementById('tabHistorial').classList.remove('activa'); pintar(); };
document.getElementById('tabHistorial').onclick = function () { vista = 'historial'; this.classList.add('activa'); document.getElementById('tabActivas').classList.remove('activa'); pintar(); };

function cargar() {
  fetch('/api/citas').then(r => r.json()).then(d => {
    if (!d.ok) return;
    todas = d.citas;
    pintar();
  });
}

function pintar() {
  var cont = document.getElementById('listaCitas');
  cont.innerHTML = '';
  var filtradas = todas.filter(c => vista === 'activas'
    ? ['Pendiente', 'Confirmada', 'Pendiente_Confirmacion'].includes(c.estado)
    : ['Completada', 'Cancelada', 'Rechazada'].includes(c.estado));

  if (!filtradas.length) {
    cont.innerHTML = '<div class="mensaje">No hay citas en esta sección.</div>';
    return;
  }

  filtradas.forEach(c => {
    var div = document.createElement('div');
    div.className = 'cita-card';
    var fecha = String(c.fecha).slice(0, 10);
    div.innerHTML =
      '<div class="cita-cabecera">' +
      '<strong>' + c.materia_nombre + '</strong><span class="badge">' + c.estado + '</span></div>' +
      '<p class="cita-linea">Asesor: <b>' + c.asesor_nombre + '</b> · ' + fecha + ' de ' + String(c.hora_inicio).slice(0,5) + ' a ' + String(c.hora_fin).slice(0,5) + ' (' + c.modalidad + ')</p>' +
      (c.ubicacion_o_enlace ? '<p class="cita-detalle">Ubicación / Sala: <a href="' + c.ubicacion_o_enlace + '" target="_blank">' + c.ubicacion_o_enlace + '</a></p>' : '') +
      (c.motivo_cancelacion ? '<p class="cita-detalle cita-motivo">Motivo: ' + c.motivo_cancelacion + '</p>' : '');

    var acc = document.createElement('div');
    acc.className = 'acciones';

    if (vista === 'activas') {
      var btnRep = document.createElement('button');
      btnRep.textContent = 'Reprogramar';
      btnRep.onclick = function () {
        var nf = prompt('Nueva fecha (AAAA-MM-DD):', fecha);
        var ni = prompt('Nueva hora inicio (HH:MM):', String(c.hora_inicio).slice(0,5));
        var nfin = prompt('Nueva hora fin (HH:MM):', String(c.hora_fin).slice(0,5));
        if (!nf || !ni || !nfin) return;
        fetch('/api/citas/' + c.id_cita + '/reprogramar', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ nueva_fecha: nf, nueva_inicio: ni, nueva_fin: nfin })
        }).then(r => r.json()).then(res => { alert(res.ok ? 'Propuesta enviada' : res.mensaje); cargar(); });
      };
      acc.appendChild(btnRep);

      var btnCan = document.createElement('button');
      btnCan.className = 'pel';
      btnCan.textContent = 'Cancelar cita';
      btnCan.onclick = function () {
        var mot = prompt('Motivo obligatorio de cancelación (mínimo 2 h antes):');
        if (!mot) return;
        fetch('/api/citas/' + c.id_cita + '/cancelar', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ motivo: mot })
        }).then(r => r.json()).then(res => { alert(res.ok ? 'Cita cancelada' : res.mensaje); cargar(); });
      };
      acc.appendChild(btnCan);
    } else if (c.estado === 'Completada' && !c.ya_calificada) {
      var btnEval = document.createElement('button');
      btnEval.className = 'prim';
      btnEval.textContent = 'Calificar asesor';
      btnEval.onclick = function () {
        var c1 = prompt('Dominio técnico del tema (1 a 5):', '5');
        var c2 = prompt('Claridad en la explicación (1 a 5):', '5');
        var com = prompt('Comentario opcional (máx 500 caracteres):', '');
        if (!c1 || !c2) return;
        fetch('/api/citas/' + c.id_cita + '/evaluar', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ criterio_1: Number(c1), criterio_2: Number(c2), comentario: com })
        }).then(r => r.json()).then(res => { alert(res.ok ? '¡Gracias por tu evaluación!' : res.mensaje); cargar(); });
      };
      acc.appendChild(btnEval);
    }

    if (c.comentario_recibido && c.id_eval_recibida) {
      var pCom = document.createElement('p');
      pCom.className = 'cita-detalle';
      pCom.textContent = 'Reseña recibida (' + c.calif_recibida + '★): "' + c.comentario_recibido + '" ';
      var btnRepCom = document.createElement('button');
      btnRepCom.className = 'pel';
      btnRepCom.textContent = 'Reportar comentario';
      btnRepCom.onclick = function () {
        if (!confirm('¿Reportar este comentario por contenido ofensivo?')) return;
        fetch('/api/evaluaciones/' + c.id_eval_recibida + '/reportar', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ motivo: 'Contenido ofensivo' })
        }).then(() => { alert('Comentario ocultado y enviado a revisión.'); cargar(); });
      };
      pCom.appendChild(btnRepCom);
      div.appendChild(pCom);
    }

    div.appendChild(acc);
    cont.appendChild(div);
  });
}

Sesion.cargar().then(cargar);
