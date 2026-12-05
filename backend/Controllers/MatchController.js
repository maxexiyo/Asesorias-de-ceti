const matchModel = require('../Models/MatchModel');
const { idUsuarioActual } = require('../Configuracion/usuarioActual');
const alumnoModel = require('../Models/DisponibilidadAlumnoModel');

const DIA_A_PANTALLA = {
    'Lunes': 'Lunes',
    'Martes': 'Martes',
    'Miercoles': 'Miércoles',
    'Jueves': 'Jueves',
    'Viernes': 'Viernes'
};

const DURACION_MINIMA = 30; // minutos mínimos para que un empalme sea útil

function aMinutos(hora) {
    const partes = String(hora).split(':');
    return parseInt(partes[0], 10) * 60 + parseInt(partes[1], 10);
}

// "16:00:00" -> "16:00"
function recortar(hora) {
    return String(hora).slice(0, 5);
}

// GET /api/matches?materia=3   (materia es opcional)
async function listar(req, res) {
    const idAlumno = idUsuarioActual(req);
    const idMateria = Number(req.query.materia);
    const materia = Number.isInteger(idMateria) && idMateria > 0 ? idMateria : null;

    try {
        // Calculamos cuántos minutos libres tiene en total el alumno
        const bloquesAlumno = await alumnoModel.listarPorAlumno(idAlumno);
        const minutosTotalesAlumno = bloquesAlumno.reduce(function (acum, b) {
            return acum + (aMinutos(b.fin) - aMinutos(b.inicio));
        }, 0);

        if (minutosTotalesAlumno === 0) {
            return res.json({ ok: true, sin_horario: true, asesores: [] });
        }

        const filas = await matchModel.tramosEnComun(idAlumno, materia);

        // Agrupamos los tramos por asesor y sumamos los minutos que coinciden
        const asesores = [];
        const porId = {};

        filas.forEach(function (fila) {
            const inicio = recortar(fila.inicio);
            const fin = recortar(fila.fin);
            const duracion = aMinutos(fin) - aMinutos(inicio);

            // Ignoramos cruces menores a 30 minutos
            if (duracion < DURACION_MINIMA) {
                return;
            }

            if (!porId[fila.id_asesor]) {
                porId[fila.id_asesor] = {
                    id_asesor: fila.id_asesor,
                    nombre: fila.nombre,
                    correo: fila.correo,
                    calificacion: fila.calificacion_promedio !== null ? Number(fila.calificacion_promedio) : null,
                    materias: fila.materias ? fila.materias.split(', ') : [],
                    minutos_comunes: 0,
                    porcentaje_match: 0,
                    bloques: []
                };
                asesores.push(porId[fila.id_asesor]);
            }

            const asesor = porId[fila.id_asesor];
            asesor.minutos_comunes += duracion;
            asesor.bloques.push({
                dia: DIA_A_PANTALLA[fila.dia],
                inicio: inicio,
                fin: fin,
                duracion: duracion
            });
        });

        // Calculamos porcentaje de compatibilidad respecto a las horas libres del alumno
        asesores.forEach(function (a) {
            const pct = Math.round((a.minutos_comunes / minutosTotalesAlumno) * 100);
            a.porcentaje_match = pct > 100 ? 100 : pct;
        });

        // Ordenar: 1) más minutos en común, 2) mejor calificación
        asesores.sort(function (a, b) {
            if (b.minutos_comunes !== a.minutos_comunes) {
                return b.minutos_comunes - a.minutos_comunes;
            }
            return (b.calificacion || 0) - (a.calificacion || 0);
        });

        res.json({ ok: true, sin_horario: false, asesores: asesores });
    } catch (error) {
        console.error('Error al calcular los matches:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

module.exports = {
    listar
};
