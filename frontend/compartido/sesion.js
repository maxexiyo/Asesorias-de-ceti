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

  window.Sesion = {
    inicio: function (rol) {
      return INICIO_POR_ROL[rol] || '/login/login.html';
    },

    cargar: function () {
      return fetch('/api/me').then(function (respuesta) {
        if (respuesta.status === 401) {
          irAlLogin('sesion');
          return new Promise(function () {});
        }
        if (!respuesta.ok) {
          throw new Error('Error del servidor');
        }
        return respuesta.json().then(function (datos) {
          return datos.usuario;
        });
      });
    },

    salir: function () {
      fetch('/api/logout', { method: 'POST' })
        .catch(function () {})
        .then(function () { irAlLogin(); });
    }
  };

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
