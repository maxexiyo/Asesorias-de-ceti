const db = require('../Configuracion/database');

// Cruza las horas libres del alumno con la disponibilidad de los asesores activos.
// Cada fila es un tramo donde los dos coinciden. Con idMateria solo salen los asesores que la imparten.
async function tramosEnComun(idAlumno, idMateria) {
    const filtroMateria = idMateria
        ? `AND EXISTS (
               SELECT 1 FROM asesor_materia am_f
               WHERE am_f.id_usuario = d.id_asesor AND am_f.id_materia = ?
           )`
        : '';

    const sql = `
        SELECT u.id_usuario AS id_asesor,
               u.nombre,
               u.correo,
               u.calificacion_promedio,
               a.dia,
               GREATEST(a.hora_inicio, d.hora_inicio) AS inicio,
               LEAST(a.hora_fin, d.hora_fin) AS fin,
               (
                   SELECT GROUP_CONCAT(m.nombre ORDER BY m.nombre SEPARATOR ', ')
                   FROM asesor_materia am
                   JOIN materia m ON m.id_materia = am.id_materia
                   WHERE am.id_usuario = u.id_usuario
               ) AS materias
        FROM disponibilidad_alumno a
        JOIN disponibilidad d
          ON d.dia = a.dia
         AND d.hora_inicio < a.hora_fin
         AND d.hora_fin > a.hora_inicio
        JOIN usuario u
          ON u.id_usuario = d.id_asesor
         AND u.rol = 'Asesor'
         AND u.activo = 1
        WHERE a.id_alumno = ?
          AND u.id_usuario <> ?
          ${filtroMateria}
        ORDER BY u.nombre, FIELD(a.dia, 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'), inicio`;

    const parametros = idMateria ? [idAlumno, idAlumno, idMateria] : [idAlumno, idAlumno];
    const [filas] = await db.execute(sql, parametros);
    return filas;
}

module.exports = {
    tramosEnComun
};
