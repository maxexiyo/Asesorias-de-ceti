(function () {
  'use strict';

  var INICIO_POR_ROL = {
    alumno: '/alumno/dashboard.html',
    asesor: '/asesor/asesor.html',
    admin: '/admin/admin.html'
  };

  function irAlLogin(error) {
    window.location.href = '/login/login.html' + (error ? '?error=' + error : '');
  }

  var CLAVE = 'usuario';
  var ROL_POR_CARPETA = { alumno: 'alumno', asesor: 'asesor', admin: 'admin' };

  function leerUsuario() {
    try {
      return JSON.parse(sessionStorage.getItem(CLAVE));
    } catch (e) {
      return null;
    }
  }

  // Todas las peticiones a /api llevan el id del usuario que inició sesión
  var fetchOriginal = window.fetch;
  window.fetch = function (url, opciones) {
    var usuario = leerUsuario();
    if (usuario && typeof url === 'string' && url.indexOf('/api/') === 0) {
      opciones = opciones || {};
      var headers = new Headers(opciones.headers || {});
      headers.set('x-usuario-id', usuario.id_usuario);
      opciones.headers = headers;
    }
    return fetchOriginal.call(window, url, opciones);
  };

  // Sin sesión no se puede entrar a ninguna página protegida
  function validarAcceso() {
    var usuario = leerUsuario();
    if (!usuario) {
      irAlLogin('sesion');
      return null;
    }
    var carpeta = window.location.pathname.split('/')[1];
    var rolRequerido = ROL_POR_CARPETA[carpeta];
    if (rolRequerido && usuario.rol !== rolRequerido) {
      window.location.href = INICIO_POR_ROL[usuario.rol] || '/login/login.html';
      return null;
    }
    return usuario;
  }

  window.Sesion = {
    inicio: function (rol) {
      return INICIO_POR_ROL[rol] || '/login/login.html';
    },

    guardar: function (usuario) {
      sessionStorage.setItem(CLAVE, JSON.stringify(usuario));
    },

    cargar: function () {
      if (!validarAcceso()) {
        return new Promise(function () {});
      }
      return fetch('/api/me').then(function (respuesta) {
        if (respuesta.status === 401) {
          sessionStorage.removeItem(CLAVE);
          irAlLogin('sesion');
          return new Promise(function () {});
        }
        if (!respuesta.ok) {
          throw new Error('Error del servidor');
        }
        return respuesta.json().then(function (datos) {
          window.Sesion.guardar(datos.usuario);
          return datos.usuario;
        });
      });
    },

    salir: function () {
      sessionStorage.removeItem(CLAVE);
      fetch('/api/logout', { method: 'POST' })
        .catch(function () {})
        .then(function () { irAlLogin(); });
    }
  };

  // Si no hay sesión, la página ni se queda abierta
  validarAcceso();

  // RNF3.2: Alerta visual previa a expiración por 30 min de inactividad
  var TIEMPO_TOTAL_MS = 30 * 60 * 1000;
  var TIEMPO_AVISO_MS = 28 * 60 * 1000;
  var timerAviso, timerExpirar;

  function reiniciarTemporizadorSesion() {
    clearTimeout(timerAviso);
    clearTimeout(timerExpirar);

    timerAviso = setTimeout(function () {
      if (confirm('Tu sesión expirará en 2 minutos por inactividad. ¿Deseas mantenerla activa?')) {
        fetch('/api/me').then(reiniciarTemporizadorSesion);
      }
    }, TIEMPO_AVISO_MS);

    timerExpirar = setTimeout(function () {
      window.Sesion.salir();
    }, TIEMPO_TOTAL_MS);
  }

  ['click', 'keydown', 'scroll'].forEach(function (evt) {
    document.addEventListener(evt, reiniciarTemporizadorSesion, { passive: true });
  });
  reiniciarTemporizadorSesion();
})();
