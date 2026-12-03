// Administración de usuarios (solo admin)
var inputBusqueda = document.getElementById('busqueda');
var filtroRol = document.getElementById('filtroRol');
var cuerpo = document.getElementById('cuerpo');
var contador = document.getElementById('contador');
var mensaje = document.getElementById('mensaje');

var miId = null;
var temporizador;
var numeroPeticion = 0;

var ERRORES = {
    propia: 'No puedes hacer eso con tu propia cuenta.',
    relacionado: 'Ese usuario tiene citas o evaluaciones. Mejor desactívalo en lugar de eliminarlo.',
    no_existe: 'El usuario ya no existe.',
    datos: 'Datos no válidos.',
    permiso: 'No tienes permiso para hacer esto.'
};

document.getElementById('btnSalir').addEventListener('click', Sesion.salir);

function crear(etiqueta, clase, texto) {
    var elemento = document.createElement(etiqueta);
    if (clase) {
        elemento.className = clase;
    }
    if (texto !== undefined) {
        elemento.textContent = texto;
    }
    return elemento;
}

function mostrarMensaje(texto, esError) {
    mensaje.textContent = texto;
    mensaje.className = esError ? 'mensaje error' : 'mensaje';
    mensaje.hidden = false;
}

function pedir(url, metodo, cuerpoJson) {
    var opciones = { method: metodo, headers: {} };
    if (cuerpoJson) {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(cuerpoJson);
    }
    return fetch(url, opciones).then(function (respuesta) {
        if (respuesta.status === 401) {
            window.location.href = '/login/login.html?error=sesion';
            return new Promise(function () {});
        }
        return respuesta.json().catch(function () { return {}; }).then(function (datos) {
            return { ok: respuesta.ok, datos: datos };
        });
    });
}

// ejecuta una acción y recarga la tabla
function accion(url, metodo, cuerpoJson, textoExito) {
    pedir(url, metodo, cuerpoJson).then(function (r) {
        if (!r.ok) {
            mostrarMensaje(ERRORES[r.datos.error] || 'No se pudo completar la acción.', true);
            return;
        }
        mostrarMensaje(textoExito, false);
        cargarUsuarios();
    }).catch(function () {
        mostrarMensaje('No se pudo conectar con el servidor.', true);
    });
}

function crearFila(u) {
    var esYo = u.id_usuario === miId;
    var fila = document.createElement('tr');

    fila.appendChild(crear('td', '', u.nombre + (esYo ? ' (tú)' : '')));
    fila.appendChild(crear('td', '', u.codigo));
    fila.appendChild(crear('td', '', u.correo));

    // rol editable
    var celdaRol = document.createElement('td');
    var select = document.createElement('select');
    ['Alumno', 'Asesor', 'Admin'].forEach(function (rol) {
        var opcion = crear('option', '', rol);
        opcion.value = rol;
        if (rol === u.rol) {
            opcion.selected = true;
        }
        select.appendChild(opcion);
    });
    select.disabled = esYo;
    select.addEventListener('change', function () {
        if (!confirm('¿Cambiar el rol de ' + u.nombre + ' a ' + select.value + '?')) {
            select.value = u.rol;
            return;
        }
        accion('/api/admin/usuarios/' + u.id_usuario + '/rol', 'PUT', { rol: select.value }, 'Rol actualizado.');
    });
    celdaRol.appendChild(select);
    fila.appendChild(celdaRol);

    // estado
    var celdaEstado = document.createElement('td');
    var activo = Number(u.activo) === 1;
    celdaEstado.appendChild(crear('span', activo ? 'estado' : 'estado off', activo ? 'Activa' : 'Desactivada'));
    if (Number(u.bloqueado) === 1) {
        celdaEstado.appendChild(document.createTextNode(' '));
        celdaEstado.appendChild(crear('span', 'estado off', 'Bloqueada'));
    }
    fila.appendChild(celdaEstado);

    // acciones
    var celdaAcc = document.createElement('td');
    var acciones = crear('div', 'acciones');

    var btnActivo = crear('button', '', activo ? 'Desactivar' : 'Activar');
    btnActivo.type = 'button';
    btnActivo.disabled = esYo;
    btnActivo.addEventListener('click', function () {
        accion('/api/admin/usuarios/' + u.id_usuario + '/activo', 'PUT', { activo: !activo },
            activo ? 'Cuenta desactivada.' : 'Cuenta activada.');
    });
    acciones.appendChild(btnActivo);

    if (Number(u.bloqueado) === 1 || Number(u.intentos_fallidos) > 0) {
        var btnDesb = crear('button', '', 'Desbloquear');
        btnDesb.type = 'button';
        btnDesb.addEventListener('click', function () {
            accion('/api/admin/usuarios/' + u.id_usuario + '/desbloquear', 'POST', null, 'Cuenta desbloqueada.');
        });
        acciones.appendChild(btnDesb);
    }

    var btnBorrar = crear('button', 'borrar', 'Eliminar');
    btnBorrar.type = 'button';
    btnBorrar.disabled = esYo;
    btnBorrar.addEventListener('click', function () {
        if (!confirm('¿Eliminar a ' + u.nombre + '? Esta acción no se puede deshacer.')) {
            return;
        }
        accion('/api/admin/usuarios/' + u.id_usuario, 'DELETE', null, 'Usuario eliminado.');
    });
    acciones.appendChild(btnBorrar);

    celdaAcc.appendChild(acciones);
    fila.appendChild(celdaAcc);
    return fila;
}

function pintar(usuarios) {
    cuerpo.textContent = '';
    if (!usuarios.length) {
        var fila = document.createElement('tr');
        var celda = crear('td', '', 'No hay usuarios con ese filtro.');
        celda.colSpan = 6;
        fila.appendChild(celda);
        cuerpo.appendChild(fila);
    }
    usuarios.forEach(function (u) {
        cuerpo.appendChild(crearFila(u));
    });
    contador.textContent = usuarios.length + (usuarios.length === 1 ? ' usuario' : ' usuarios');
}

function cargarUsuarios() {
    var mia = ++numeroPeticion;
    var url = '/api/admin/usuarios?q=' + encodeURIComponent(inputBusqueda.value.trim()) +
              '&rol=' + encodeURIComponent(filtroRol.value);
    pedir(url, 'GET').then(function (r) {
        if (mia !== numeroPeticion) {
            return; // llegó una respuesta más nueva
        }
        if (!r.ok) {
            mostrarMensaje('No se pudo cargar la lista de usuarios.', true);
            return;
        }
        pintar(r.datos.usuarios);
    }).catch(function () {
        mostrarMensaje('No se pudo conectar con el servidor.', true);
    });
}

inputBusqueda.addEventListener('input', function () {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargarUsuarios, 300);
});
filtroRol.addEventListener('change', cargarUsuarios);

Sesion.cargar().then(function (usuario) {
    miId = usuario.id_usuario;
    cargarUsuarios();
}).catch(function () {
    mostrarMensaje('No se pudo cargar tu sesión.', true);
});
