// Horas libres del alumno y asesores compatibles.
// Los bloques viven en la base de datos: esta pantalla habla con /api/mi-horario y /api/matches.

var selectDia = document.getElementById("selectDia");
var inputInicio = document.getElementById("inputInicio");
var inputFin = document.getElementById("inputFin");
var btnAgregar = document.getElementById("btnAgregar");
var btnLimpiar = document.getElementById("btnLimpiar");
var btnSalir = document.getElementById("btnSalir");
var errorFormulario = document.getElementById("errorFormulario");
var semana = document.getElementById("semana");
var totalBloques = document.getElementById("totalBloques");
var totalHoras = document.getElementById("totalHoras");
var selectMateria = document.getElementById("selectMateria");
var listaMatches = document.getElementById("listaMatches");
var mensaje = document.getElementById("mensaje");

var DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

var bloques = [];    // lo que hay guardado en la base de datos
var ocupado = false; // evita doble clic mientras se guarda

// ---------- Mensaje emergente ----------
var temporizador = null;
function mostrarMensaje(texto, esError) {
  mensaje.textContent = texto;
  mensaje.classList.add("visible");
  mensaje.classList.toggle("error-msg", !!esError);
  clearTimeout(temporizador);
  temporizador = setTimeout(function () {
    mensaje.classList.remove("visible");
  }, 3000);
}

// ---------- Ayudas de horas ----------
function aMinutos(hora) {
  var partes = hora.split(":");
  return parseInt(partes[0], 10) * 60 + parseInt(partes[1], 10);
}

function aTexto(minutos) {
  var horas = Math.floor(minutos / 60);
  var resto = minutos % 60;
  if (horas === 0) return resto + " min";
  if (resto === 0) return horas + " h";
  return horas + " h " + resto + " min";
}

// ---------- Hablar con el servidor ----------
// Devuelve { estado, datos }. Si la sesión se acabó, manda al login.
function pedir(url, metodo, cuerpo) {
  var opciones = { method: metodo || "GET", headers: {} };
  if (cuerpo) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }
  return fetch(url, opciones).then(function (respuesta) {
    if (respuesta.status === 401) {
      window.location.href = "/login/login.html?error=sesion";
      return new Promise(function () {});
    }
    return respuesta.json().catch(function () { return {}; }).then(function (datos) {
      return { estado: respuesta.status, datos: datos };
    });
  });
}

function cargarBloques() {
  return pedir("/api/mi-horario").then(function (r) {
    if (r.estado !== 200 || !r.datos.ok) {
      throw new Error("No se pudo cargar");
    }
    bloques = r.datos.bloques;
    dibujarSemana();
    return cargarMatches();
  });
}

// ---------- Validar el formulario (el servidor vuelve a revisar todo) ----------
function validarBloque() {
  var dia = selectDia.value;
  var inicio = inputInicio.value;
  var fin = inputFin.value;

  if (inicio === "" || fin === "") {
    return "Elige la hora de inicio y la hora de fin";
  }

  var min1 = aMinutos(inicio);
  var min2 = aMinutos(fin);

  if (min1 < 7 * 60 || min2 > 21 * 60) {
    return "El horario debe estar entre las 7:00 y las 21:00";
  }
  if (min2 <= min1) {
    return "La hora de fin debe ser después de la hora de inicio";
  }
  if (min2 - min1 < 30) {
    return "Cada bloque debe durar al menos 30 minutos";
  }

  for (var i = 0; i < bloques.length; i++) {
    var otro = bloques[i];
    if (otro.dia !== dia) continue;
    if (min1 < aMinutos(otro.fin) && min2 > aMinutos(otro.inicio)) {
      return "Se empalma con otro bloque del " + dia + " (" + otro.inicio + " a " + otro.fin + ")";
    }
  }
  return "";
}

// ---------- Dibujar la semana ----------
function crearBoton(texto, clase, alHacerClic) {
  var boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  if (clase) boton.className = clase;
  boton.addEventListener("click", alHacerClic);
  return boton;
}

function dibujarSemana() {
  semana.textContent = "";
  var minutosTotales = 0;

  DIAS.forEach(function (dia) {
    var columna = document.createElement("div");
    columna.className = "dia";

    var titulo = document.createElement("h4");
    titulo.textContent = dia;
    columna.appendChild(titulo);

    var delDia = bloques
      .filter(function (b) { return b.dia === dia; })
      .sort(function (a, b) { return aMinutos(a.inicio) - aMinutos(b.inicio); });

    if (delDia.length === 0) {
      var vacio = document.createElement("p");
      vacio.className = "sin-horario";
      vacio.textContent = "Sin horas libres";
      columna.appendChild(vacio);
    }

    delDia.forEach(function (b) {
      var duracion = aMinutos(b.fin) - aMinutos(b.inicio);
      minutosTotales += duracion;

      var caja = document.createElement("div");
      caja.className = "bloque";

      var horas = document.createElement("div");
      horas.className = "horas";
      horas.textContent = b.inicio + " – " + b.fin;

      var dur = document.createElement("div");
      dur.className = "duracion";
      dur.textContent = aTexto(duracion);

      caja.appendChild(horas);
      caja.appendChild(dur);
      caja.appendChild(crearBoton("Borrar", "borrar", function () { borrarBloque(b.id); }));
      columna.appendChild(caja);
    });

    semana.appendChild(columna);
  });

  totalBloques.textContent = bloques.length;
  totalHoras.textContent = aTexto(minutosTotales);
}

// ---------- Agregar ----------
btnAgregar.addEventListener("click", function () {
  if (ocupado) return;

  var error = validarBloque();
  errorFormulario.textContent = error;
  if (error !== "") {
    mostrarMensaje("Revisa el horario", true);
    return;
  }

  var datos = { dia: selectDia.value, inicio: inputInicio.value, fin: inputFin.value };

  ocupado = true;
  pedir("/api/mi-horario", "POST", datos)
    .then(function (r) {
      if (!r.datos.ok) {
        errorFormulario.textContent = r.datos.mensaje || "No se pudo guardar";
        mostrarMensaje(r.datos.mensaje || "No se pudo guardar", true);
        return;
      }
      mostrarMensaje("Bloque agregado", false);
      inputInicio.value = "";
      inputFin.value = "";
      errorFormulario.textContent = "";
      return cargarBloques();
    })
    .catch(function () {
      mostrarMensaje("No se pudo conectar con el servidor", true);
    })
    .then(function () { ocupado = false; });
});

// ---------- Borrar ----------
function borrarBloque(id) {
  if (!confirm("¿Seguro que quieres borrar este bloque?")) return;

  pedir("/api/mi-horario/" + id, "DELETE")
    .then(function (r) {
      if (!r.datos.ok) {
        mostrarMensaje("No se pudo borrar el bloque", true);
        return;
      }
      mostrarMensaje("Bloque borrado", false);
      return cargarBloques();
    })
    .catch(function () {
      mostrarMensaje("No se pudo conectar con el servidor", true);
    });
}

btnLimpiar.addEventListener("click", function () {
  if (bloques.length === 0) {
    mostrarMensaje("No tienes bloques para borrar", true);
    return;
  }
  if (!confirm("¿Seguro que quieres borrar TODAS tus horas libres?")) return;

  pedir("/api/mi-horario", "DELETE")
    .then(function (r) {
      if (!r.datos.ok) {
        mostrarMensaje("No se pudieron borrar las horas libres", true);
        return;
      }
      mostrarMensaje("Horas libres borradas", false);
      return cargarBloques();
    })
    .catch(function () {
      mostrarMensaje("No se pudo conectar con el servidor", true);
    });
});

// ---------- Asesores compatibles ----------
function cargarMaterias() {
  return pedir("/api/materias?q=&orden=nombre&conAsesores=1").then(function (r) {
    if (r.estado !== 200 || !r.datos.ok) return;
    r.datos.materias.forEach(function (m) {
      var opcion = document.createElement("option");
      opcion.value = m.id_materia;
      opcion.textContent = m.nombre;
      selectMateria.appendChild(opcion);
    });
  });
}

function cargarMatches() {
  var url = "/api/matches";
  if (selectMateria.value !== "") {
    url += "?materia=" + selectMateria.value;
  }
  return pedir(url).then(function (r) {
    if (r.estado !== 200 || !r.datos.ok) {
      throw new Error("No se pudo cargar");
    }
    dibujarMatches(r.datos.asesores);
  });
}

function dibujarMatches(asesores) {
  listaMatches.textContent = "";

  if (asesores.length === 0) {
    var vacio = document.createElement("p");
    vacio.className = "sin-matches";
    vacio.textContent = bloques.length === 0
      ? "Agrega tus horas libres para ver qué asesores coinciden contigo."
      : "Ningún asesor coincide con tus horas libres (mínimo 30 min) para este filtro.";
    listaMatches.appendChild(vacio);
    return;
  }

  asesores.forEach(function (a) {
    var tarjeta = document.createElement("div");
    tarjeta.className = "match";

    var nombre = document.createElement("h4");
    var califTexto = a.calificacion !== null ? " · ★ " + a.calificacion.toFixed(1) : " · Sin calificación aún";
    nombre.textContent = a.nombre + califTexto;
    tarjeta.appendChild(nombre);

    if (a.materias && a.materias.length > 0) {
      var mat = document.createElement("p");
      mat.className = "ayuda";
      mat.style.margin = "0 0 6px 0";
      mat.textContent = "Materias: " + a.materias.join(", ");
      tarjeta.appendChild(mat);
    }

    var resumen = document.createElement("p");
    resumen.className = "coincidencia";
    resumen.textContent = "Coinciden " + aTexto(a.minutos_comunes) + " a la semana (" + a.porcentaje_match + "% de tu horario)";
    tarjeta.appendChild(resumen);

    a.bloques.forEach(function (b) {
      var tramo = document.createElement("span");
      tramo.className = "tramo";
      tramo.textContent = b.dia + " " + b.inicio + " – " + b.fin;
      tarjeta.appendChild(tramo);
    });


    var btnAgendar = document.createElement("button");
    btnAgendar.type = "button";
    btnAgendar.className = "btn btn-naranja";
    btnAgendar.style.marginTop = "10px";
    btnAgendar.textContent = "Agendar asesoría";
    btnAgendar.addEventListener("click", function () {
      var matId = selectMateria.value || prompt("Escribe el ID de la materia que deseas agendar:");
      if (!matId) { alert("Selecciona primero una materia en el filtro."); return; }
      var fecha = prompt("Fecha de la asesoría (AAAA-MM-DD):");
      var primerBloque = a.bloques[0] || { inicio: "10:00", fin: "11:00" };
      var hIni = prompt("Hora de inicio (HH:MM):", primerBloque.inicio);
      var hFin = prompt("Hora de fin (HH:MM):", primerBloque.fin);
      var mod = prompt("Modalidad (Presencial o Virtual):", "Presencial");
      var tema = prompt("Tema o duda principal:", "");
      if (!fecha || !hIni || !hFin) return;
      pedir("/api/citas", "POST", {
        id_asesor: a.id_asesor,
        id_materia: Number(matId),
        fecha: fecha,
        hora_inicio: hIni,
        hora_fin: hFin,
        modalidad: mod === "Virtual" ? "Virtual" : "Presencial",
        tema: tema
      }).then(function (res) {
        if (!res.datos.ok) {
          mostrarMensaje(res.datos.mensaje || "No se pudo agendar", true);
          return;
        }
        mostrarMensaje("Solicitud de cita enviada al asesor", false);
      });
    });
    tarjeta.appendChild(btnAgendar);

    listaMatches.appendChild(tarjeta);
  });
}

selectMateria.addEventListener("change", function () {
  cargarMatches().catch(function () {
    mostrarMensaje("No se pudieron cargar los asesores", true);
  });
});

// ---------- Salir ----------
btnSalir.addEventListener("click", Sesion.salir);

// ---------- Al abrir la página ----------
Sesion.cargar()
  .then(function () { return cargarMaterias(); })
  .then(function () {
    var params = new URLSearchParams(window.location.search);
    var materiaUrl = params.get("materia");
    if (materiaUrl) {
      selectMateria.value = materiaUrl;
    }
    return cargarBloques();
  })
  .catch(function () {
    mostrarMensaje("No se pudo cargar tu horario. Revisa que el servidor esté encendido.", true);
  });