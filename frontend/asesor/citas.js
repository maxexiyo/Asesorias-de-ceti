document.getElementById('btnSalir').addEventListener('click', Sesion.salir);
function cargar() {
  fetch('/api/citas').then(r => r.json()).then(d => {
    var cont = document.getElementById('listaCitas');
    cont.innerHTML = '';
    if (!d.ok || !d.citas.length) {
      cont.innerHTML = '<div class="mensaje">No tienes citas registradas aún.</div>';
      return;
    }
    d.citas.forEach(c => {
      var div = document.createElement('div');
      div.className = 'cita-card';
      var fecha = String(c.fecha).slice(0, 10);
      div.innerHTML =
        '<div class="cita-cabecera"><strong>' + c.materia_nombre + '</strong><span class="badge">' + c.estado + '</span></div>' +
        '<p class="cita-linea">Alumno: <b>' + c.alumno_nombre + '</b> · ' + fecha + ' ' + String(c.hora_inicio).slice(0,5) + '–' + String(c.hora_fin).slice(0,5) + ' (' + c.modalidad + ')</p>' +
        (c.tema ? '<p class="cita-detalle">Tema: ' + c.tema + '</p>' : '') +
        (c.ubicacion_o_enlace ? '<p class="cita-detalle">Lugar/Enlace: ' + c.ubicacion_o_enlace + '</p>' : '');

      var acc = document.createElement('div');
      acc.className = 'acciones';

      if (c.estado === 'Pendiente') {
        var bAcep = document.createElement('button');
        bAcep.className = 'prim';
        bAcep.textContent = 'Aceptar solicitud';
        bAcep.onclick = function () {
          var ubic = c.modalidad === 'Presencial' ? prompt('Lugar / cubículo:', 'Edificio B - Sala de Asesorías') : null;
          fetch('/api/citas/' + c.id_cita + '/aceptar', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ ubicacion: ubic })
          }).then(() => cargar());
        };
        acc.appendChild(bAcep);

        var bRech = document.createElement('button');
        bRech.className = 'pel';
        bRech.textContent = 'Rechazar';
        bRech.onclick = function () {
          var mot = prompt('Motivo obligatorio del rechazo:');
          if (!mot) return;
          fetch('/api/citas/' + c.id_cita + '/rechazar', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ motivo: mot })
          }).then(() => cargar());
        };
        acc.appendChild(bRech);
      }

      if (c.estado === 'Confirmada') {
        var bComp = document.createElement('button');
        bComp.className = 'prim';
        bComp.textContent = 'Cerrar como Completada';
        bComp.onclick = function () {
          fetch('/api/citas/' + c.id_cita + '/cerrar', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ asistio: true })
          }).then(() => cargar());
        };
        acc.appendChild(bComp);

        var bInas = document.createElement('button');
        bInas.className = 'pel';
        bInas.textContent = 'Cerrar por inasistencia';
        bInas.onclick = function () {
          fetch('/api/citas/' + c.id_cita + '/cerrar', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ asistio: false })
          }).then(() => cargar());
        };
        acc.appendChild(bInas);
      }

      if (c.estado === 'Completada' && !c.ya_calificada) {
        var bEv = document.createElement('button');
        bEv.className = 'prim';
        bEv.textContent = 'Evaluar alumno';
        bEv.onclick = function () {
          var c1 = prompt('Puntualidad del alumno (1 a 5):', '5');
          var c2 = prompt('Compromiso / participación (1 a 5):', '5');
          var com = prompt('Comentario opcional:', '');
          if (!c1 || !c2) return;
          fetch('/api/citas/' + c.id_cita + '/evaluar', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ criterio_1: Number(c1), criterio_2: Number(c2), comentario: com })
          }).then(() => cargar());
        };
        acc.appendChild(bEv);
      }

      div.appendChild(acc);
      cont.appendChild(div);
    });
  });
}
Sesion.cargar().then(cargar);
