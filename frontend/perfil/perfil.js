// ---------- 1. BUSCAR LOS ELEMENTOS DEL HTML ----------
var foto = document.getElementById("foto");
var archivoFoto = document.getElementById("archivoFoto");
var btnCambiarFoto = document.getElementById("btnCambiarFoto");
var btnQuitarFoto = document.getElementById("btnQuitarFoto");
var textoNombre = document.getElementById("textoNombre");
var textoRol = document.getElementById("textoRol");
var inputNombre = document.getElementById("inputNombre");
var inputCorreo = document.getElementById("inputCorreo");
var errorNombre = document.getElementById("errorNombre");
var btnGuardar = document.getElementById("btnGuardar");
var btnGuardarHorario = document.getElementById("btnGuardarHorario");
var btnSalir = document.getElementById("btnSalir");
var seccionDisponibilidad = document.getElementById("seccionDisponibilidad");
var bloques = document.querySelectorAll(".bloque");
var mensaje = document.getElementById("mensaje");

// ---------- 2. DATOS DEL USUARIO ----------
// Nombre, carrera, semestre y foto viven en la base de datos (API /api/perfil).
// Solo el horario de este panel se queda en este navegador (localStorage).
var usuario = null;

function leerHorario() {
  var texto = localStorage.getItem("horario:" + usuario.correo);
  return texto == null ? [] : JSON.parse(texto);
}

function guardarHorario(lista) {
  localStorage.setItem("horario:" + usuario.correo, JSON.stringify(lista));
}

// Manda el perfil completo al servidor para que se actualice la base de datos
function guardarPerfilEnServidor() {
  return fetch("/api/perfil", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: usuario.nombre,
      carrera: usuario.carrera,
      semestre: usuario.semestre,
      foto_url: usuario.foto
    })
  }).then(function (respuesta) {
    return respuesta.json().catch(function () { return {}; }).then(function (datos) {
      if (!respuesta.ok || !datos.ok) {
        throw new Error(datos.mensaje || "No se pudo guardar en el servidor");
      }
      // mantenemos al día el nombre que ve el resto de las páginas
      var sesion = JSON.parse(sessionStorage.getItem("usuario") || "{}");
      sesion.nombre = usuario.nombre;
      Sesion.guardar(sesion);
    });
  });
}

// Pide el perfil a la base de datos
function obtenerPerfilDelServidor() {
  return fetch("/api/perfil")
    .then(function (respuesta) {
      if (!respuesta.ok) {
        throw new Error("Error del servidor");
      }
      return respuesta.json();
    })
    .then(function (datos) {
      var u = datos.usuario;
      return {
        nombre: u.nombre,
        correo: u.correo,
        rol: u.rol,
        carrera: u.carrera,
        semestre: u.semestre,
        foto: u.foto_url || ""
      };
    });
}

// ---------- 4. MENSAJE EMERGENTE ----------
function mostrarMensaje(texto, esError) {
  mensaje.textContent = texto;
  mensaje.classList.add("visible");
  if (esError) {
    mensaje.classList.add("error-msg");
  } else {
    mensaje.classList.remove("error-msg");
  }
  setTimeout(function () {
    mensaje.classList.remove("visible");
  }, 3000);
}

// ---------- 5. MOSTRAR LOS DATOS EN LA PÁGINA ----------
function mostrarFoto() {
  if (usuario.foto) {
    foto.style.backgroundImage = "url(" + usuario.foto + ")";
    foto.textContent = "";
  } else {
    foto.style.backgroundImage = "none";
    // Letras de la foto (iniciales del nombre)
    var palabras = usuario.nombre.trim().split(" ");
    var iniciales = palabras[0][0];
    if (palabras.length > 1) {
      iniciales = iniciales + palabras[1][0];
    }
    foto.textContent = iniciales.toUpperCase();
  }
}

function mostrarHorario() {
  var guardados = leerHorario();
  for (var i = 0; i < bloques.length; i++) {
    if (guardados.indexOf(i) != -1) {
      bloques[i].classList.add("activo");
    } else {
      bloques[i].classList.remove("activo");
    }
  }
}

function cargarPerfil() {
  textoNombre.textContent = usuario.nombre;
  inputNombre.value = usuario.nombre;
  inputCorreo.value = usuario.correo;

  if (usuario.rol == "asesor") {
    textoRol.textContent = "Asesor · " + usuario.correo;
    seccionDisponibilidad.classList.remove("oculto");
    mostrarHorario();
  } else {
    textoRol.textContent = "Alumno · " + usuario.correo;
  }

  mostrarFoto();
}

// ---------- 6. CAMBIAR FOTO ----------
foto.addEventListener("click", function () {
  archivoFoto.click();
});

btnCambiarFoto.addEventListener("click", function () {
  archivoFoto.click();
});

archivoFoto.addEventListener("change", function () {
  var archivo = archivoFoto.files[0];
  if (!archivo) {
    return;
  }

  if (archivo.type.indexOf("image") != 0) {
    mostrarMensaje("Elige un archivo de imagen", true);
    return;
  }

  var lector = new FileReader();
  lector.onload = function (evento) {
    // Achicamos la imagen a 200x200 para que quepa en el guardado
    var imagen = new Image();
    imagen.onload = function () {
      var lienzo = document.createElement("canvas");
      lienzo.width = 200;
      lienzo.height = 200;
      var pincel = lienzo.getContext("2d");

      // Recortamos al centro para que quede cuadrada
      var lado = Math.min(imagen.width, imagen.height);
      var x = (imagen.width - lado) / 2;
      var y = (imagen.height - lado) / 2;
      pincel.drawImage(imagen, x, y, lado, lado, 0, 0, 200, 200);

      var fotoAnterior = usuario.foto;
      usuario.foto = lienzo.toDataURL("image/jpeg", 0.8);
      guardarPerfilEnServidor()
        .then(function () {
          mostrarFoto();
          mostrarMensaje("Foto de perfil guardada", false);
        })
        .catch(function (error) {
          usuario.foto = fotoAnterior;
          mostrarMensaje(error.message, true);
        });
    };
    imagen.src = evento.target.result;
  };
  lector.readAsDataURL(archivo);
  archivoFoto.value = "";
});

btnQuitarFoto.addEventListener("click", function () {
  if (!usuario.foto) {
    mostrarMensaje("No tienes foto para quitar", true);
    return;
  }
  var fotoAnterior = usuario.foto;
  usuario.foto = "";
  guardarPerfilEnServidor()
    .then(function () {
      mostrarFoto();
      mostrarMensaje("Foto eliminada", false);
    })
    .catch(function (error) {
      usuario.foto = fotoAnterior;
      mostrarMensaje(error.message, true);
    });
});

// ---------- 7. GUARDAR EL NOMBRE ----------
btnGuardar.addEventListener("click", function () {
  var nuevoNombre = inputNombre.value.trim();

  inputNombre.classList.remove("con-error");
  errorNombre.classList.remove("visible");

  if (nuevoNombre.length < 3) {
    inputNombre.classList.add("con-error");
    errorNombre.classList.add("visible");
    mostrarMensaje("Revisa el nombre", true);
    return;
  }

  var nombreAnterior = usuario.nombre;
  usuario.nombre = nuevoNombre;
  btnGuardar.disabled = true;

  guardarPerfilEnServidor()
    .then(function () {
      cargarPerfil();
      mostrarMensaje("Perfil guardado", false);

      // después de guardar, lo mandamos a la vista de su rol
      setTimeout(function () {
        window.location.href = Sesion.inicio(usuario.rol);
      }, 1200);
    })
    .catch(function (error) {
      usuario.nombre = nombreAnterior;
      btnGuardar.disabled = false;
      mostrarMensaje(error.message, true);
    });
});

// ---------- 8. DISPONIBILIDAD DEL ASESOR ----------
for (var i = 0; i < bloques.length; i++) {
  bloques[i].addEventListener("click", function () {
    this.classList.toggle("activo");
  });
}

btnGuardarHorario.addEventListener("click", function () {
  var elegidos = [];
  for (var i = 0; i < bloques.length; i++) {
    if (bloques[i].classList.contains("activo")) {
      elegidos.push(i);
    }
  }

  if (elegidos.length == 0) {
    mostrarMensaje("Marca al menos un bloque de horario", true);
    return;
  }

  guardarHorario(elegidos);
  mostrarMensaje("Disponibilidad guardada (" + elegidos.length + " bloques)", false);
});

// ---------- 9. SALIR ----------
// Borra la sesión del navegador; los datos del usuario se quedan en la base de datos
btnSalir.addEventListener("click", function () {
  Sesion.salir();
});

// ---------- 10. EJECUTAR AL ABRIR ----------
Sesion.cargar()
  .then(function () {
    return obtenerPerfilDelServidor();
  })
  .then(function (datos) {
    usuario = datos;
    document.getElementById("enlaceVolver").href = Sesion.inicio(usuario.rol);
    cargarPerfil();
  })
  .catch(function () {
    mostrarMensaje("No se pudo cargar tu perfil. Revisa que el servidor esté encendido.", true);
  });
