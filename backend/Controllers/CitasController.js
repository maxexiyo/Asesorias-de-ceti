const crypto = require('crypto');
const db = require('../Configuracion/database');

async function solicitarCita(req, res) {
    const idAlumno = req.session.usuario.id_usuario;
    const { id_asesor, id_materia, fecha, hora_inicio, hora_fin, modalidad, tema } = req.body;

    if (!id_asesor || !id_materia || !fecha || !hora_inicio || !hora_fin) {
        return res.status(400).json({ ok: false, mensaje: 'Faltan datos obligatorios de la cita.' });
    }

    try {
        const [empalme] = await db.execute(
            `SELECT 1 FROM cita
             WHERE (id_asesor = ? OR id_alumno = ?)
               AND fecha = ?
               AND estado = 'Confirmada'
               AND hora_inicio < ? AND hora_fin > ?`,
            [id_asesor, idAlumno, fecha, hora_fin, hora_inicio]
        );
        if (empalme.length > 0) {
            return res.status(409).json({ ok: false, mensaje: 'Ya existe una cita confirmada en ese horario.' });
        }

        const [resultado] = await db.execute(
            `INSERT INTO cita (id_alumno, id_asesor, id_materia, fecha, hora_inicio, hora_fin, modalidad, tema, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pendiente')`,
            [idAlumno, id_asesor, id_materia, fecha, hora_inicio, hora_fin, modalidad || 'Presencial', tema || null]
        );

        await db.execute(
            `INSERT INTO historial_citas (id_cita, estado_anterior, estado_nuevo, fecha_nueva, hora_nueva, id_usuario)
             VALUES (?, NULL, 'Pendiente', ?, ?, ?)`,
            [resultado.insertId, fecha, hora_inicio, idAlumno]
        );

        res.status(201).json({ ok: true, id_cita: resultado.insertId });
    } catch (error) {
        console.error('Error al solicitar cita:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function aceptarCita(req, res) {
    const idAsesor = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);

    try {
        const [filas] = await db.execute(
            'SELECT * FROM cita WHERE id_cita = ? AND id_asesor = ? LIMIT 1',
            [idCita, idAsesor]
        );
        const cita = filas[0];
        if (!cita || cita.estado !== 'Pendiente') {
            return res.status(400).json({ ok: false, mensaje: 'La cita no está pendiente.' });
        }

        const enlace = cita.modalidad === 'Virtual'
            ? `https://meet.jit.si/CETI-Asesoria-${idCita}-${crypto.randomBytes(4).toString('hex')}`
            : (req.body.ubicacion || 'Cubículo de Asesorías - Edificio B');

        await db.execute(
            `UPDATE cita SET estado = 'Confirmada', ubicacion_o_enlace = ? WHERE id_cita = ?`,
            [enlace, idCita]
        );
        await db.execute(
            `INSERT INTO historial_citas (id_cita, estado_anterior, estado_nuevo, id_usuario)
             VALUES (?, 'Pendiente', 'Confirmada', ?)`,
            [idCita, idAsesor]
        );

        res.json({ ok: true, ubicacion_o_enlace: enlace });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function rechazarCita(req, res) {
    const idAsesor = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const motivo = typeof req.body.motivo === 'string' ? req.body.motivo.trim() : '';

    if (!motivo) {
        return res.status(400).json({ ok: false, mensaje: 'Debes indicar el motivo del rechazo.' });
    }

    try {
        const [r] = await db.execute(
            `UPDATE cita SET estado = 'Rechazada', motivo_cancelacion = ?, cancelada_por = ?
             WHERE id_cita = ? AND id_asesor = ? AND estado = 'Pendiente'`,
            [motivo, idAsesor, idCita, idAsesor]
        );
        if (!r.affectedRows) {
            return res.status(400).json({ ok: false, mensaje: 'No se pudo rechazar la cita.' });
        }
        await db.execute(
            `INSERT INTO historial_citas (id_cita, estado_anterior, estado_nuevo, id_usuario)
             VALUES (?, 'Pendiente', 'Rechazada', ?)`,
            [idCita, idAsesor]
        );
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function proponerReprogramacion(req, res) {
    const idUsuario = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const { nueva_fecha, nueva_inicio, nueva_fin } = req.body;

    if (!nueva_fecha || !nueva_inicio || !nueva_fin) {
        return res.status(400).json({ ok: false, mensaje: 'Indica nueva fecha y horario.' });
    }

    try {
        const [r] = await db.execute(
            `UPDATE cita
             SET estado = 'Pendiente_Confirmacion',
                 propuesta_fecha = ?, propuesta_inicio = ?, propuesta_fin = ?, propuesta_por = ?
             WHERE id_cita = ? AND (id_alumno = ? OR id_asesor = ?)
               AND estado IN ('Pendiente', 'Confirmada')`,
            [nueva_fecha, nueva_inicio, nueva_fin, idUsuario, idCita, idUsuario, idUsuario]
        );
        if (!r.affectedRows) {
            return res.status(400).json({ ok: false, mensaje: 'No se puede reprogramar esta cita.' });
        }
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function responderReprogramacion(req, res) {
    const idUsuario = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const { aceptar } = req.body;

    try {
        const [filas] = await db.execute(
            `SELECT * FROM cita WHERE id_cita = ? AND (id_alumno = ? OR id_asesor = ?) LIMIT 1`,
            [idCita, idUsuario, idUsuario]
        );
        const cita = filas[0];
        if (!cita || cita.estado !== 'Pendiente_Confirmacion' || cita.propuesta_por === idUsuario) {
            return res.status(400).json({ ok: false, mensaje: 'No hay propuesta válida por responder.' });
        }

        if (aceptar) {
            await db.execute(
                `UPDATE cita
                 SET fecha = propuesta_fecha, hora_inicio = propuesta_inicio, hora_fin = propuesta_fin,
                     estado = 'Confirmada', propuesta_fecha = NULL, propuesta_inicio = NULL,
                     propuesta_fin = NULL, propuesta_por = NULL
                 WHERE id_cita = ?`,
                [idCita]
            );
        } else {
            await db.execute(
                `UPDATE cita
                 SET estado = 'Cancelada', motivo_cancelacion = 'Reprogramación rechazada',
                     cancelada_por = ?, propuesta_fecha = NULL, propuesta_inicio = NULL,
                     propuesta_fin = NULL, propuesta_por = NULL
                 WHERE id_cita = ?`,
                [idUsuario, idCita]
            );
        }
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function cancelarCita(req, res) {
    const idUsuario = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const motivo = typeof req.body.motivo === 'string' ? req.body.motivo.trim() : '';

    if (!motivo) {
        return res.status(400).json({ ok: false, mensaje: 'El motivo de cancelación es obligatorio.' });
    }

    try {
        const [filas] = await db.execute(
            `SELECT * FROM cita WHERE id_cita = ? AND (id_alumno = ? OR id_asesor = ?) LIMIT 1`,
            [idCita, idUsuario, idUsuario]
        );
        const cita = filas[0];
        if (!cita || ['Completada', 'Cancelada', 'Rechazada'].includes(cita.estado)) {
            return res.status(400).json({ ok: false, mensaje: 'La cita ya no puede cancelarse.' });
        }

        const fechaStr = cita.fecha instanceof Date ? cita.fecha.toISOString().slice(0, 10) : String(cita.fecha).slice(0, 10);
        const inicioCita = new Date(`${fechaStr}T${cita.hora_inicio}`);
        const horasRestantes = (inicioCita - new Date()) / (1000 * 60 * 60);
        if (horasRestantes < 2) {
            return res.status(400).json({ ok: false, mensaje: 'Solo puedes cancelar con al menos 2 horas de anticipación.' });
        }

        await db.execute(
            `UPDATE cita SET estado = 'Cancelada', motivo_cancelacion = ?, cancelada_por = ? WHERE id_cita = ?`,
            [motivo, idUsuario, idCita]
        );
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function cerrarCita(req, res) {
    const idAsesor = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const { asistio } = req.body;

    try {
        const nuevoEstado = asistio ? 'Completada' : 'Cancelada';
        const motivo = asistio ? null : 'Cancelada por inasistencia';
        const [r] = await db.execute(
            `UPDATE cita SET estado = ?, motivo_cancelacion = ?
             WHERE id_cita = ? AND id_asesor = ? AND estado = 'Confirmada'`,
            [nuevoEstado, motivo, idCita, idAsesor]
        );
        if (!r.affectedRows) {
            return res.status(400).json({ ok: false, mensaje: 'Solo se pueden cerrar citas confirmadas.' });
        }
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function listarMisCitas(req, res) {
    const idUsuario = req.session.usuario.id_usuario;
    try {
        const [citas] = await db.execute(
            `SELECT c.*, m.nombre AS materia_nombre, m.clave AS materia_clave,
                    ua.nombre AS alumno_nombre, us.nombre AS asesor_nombre,
                    EXISTS(SELECT 1 FROM evaluacion e WHERE e.id_cita = c.id_cita AND e.id_evaluador = ?) AS ya_calificada,
                    (SELECT e2.id_evaluacion FROM evaluacion e2 WHERE e2.id_cita = c.id_cita AND e2.id_evaluado = ? AND e2.oculto = 0 LIMIT 1) AS id_eval_recibida,
                    (SELECT e2.comentario FROM evaluacion e2 WHERE e2.id_cita = c.id_cita AND e2.id_evaluado = ? AND e2.oculto = 0 LIMIT 1) AS comentario_recibido,
                    (SELECT e2.promedio_evaluacion FROM evaluacion e2 WHERE e2.id_cita = c.id_cita AND e2.id_evaluado = ? LIMIT 1) AS calif_recibida
             FROM cita c
             JOIN materia m ON m.id_materia = c.id_materia
             JOIN usuario ua ON ua.id_usuario = c.id_alumno
             JOIN usuario us ON us.id_usuario = c.id_asesor
             WHERE c.id_alumno = ? OR c.id_asesor = ?
             ORDER BY c.fecha DESC, c.hora_inicio DESC`,
            [idUsuario, idUsuario, idUsuario, idUsuario, idUsuario, idUsuario]
        );
        res.json({ ok: true, citas });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function evaluarCita(req, res) {
    const idEvaluador = req.session.usuario.id_usuario;
    const idCita = Number(req.params.id);
    const c1 = Number(req.body.criterio_1);
    const c2 = Number(req.body.criterio_2);
    const comentario = typeof req.body.comentario === 'string' ? req.body.comentario.trim().slice(0, 500) : null;

    if (![1, 2, 3, 4, 5].includes(c1) || ![1, 2, 3, 4, 5].includes(c2)) {
        return res.status(400).json({ ok: false, mensaje: 'Las calificaciones deben ser entre 1 y 5 estrellas.' });
    }

    try {
        const [filas] = await db.execute('SELECT * FROM cita WHERE id_cita = ? LIMIT 1', [idCita]);
        const cita = filas[0];
        if (!cita || cita.estado !== 'Completada') {
            return res.status(400).json({ ok: false, mensaje: 'Solo se pueden calificar citas completadas.' });
        }
        if (cita.id_alumno !== idEvaluador && cita.id_asesor !== idEvaluador) {
            return res.status(403).json({ ok: false, mensaje: 'No participaste en esta cita.' });
        }

        const esAlumno = cita.id_alumno === idEvaluador;
        const idEvaluado = esAlumno ? cita.id_asesor : cita.id_alumno;
        const tipoEvaluacion = esAlumno ? 'Alumno_a_Asesor' : 'Asesor_a_Alumno';
        const promedio = Number(((c1 + c2) / 2).toFixed(2));

        await db.execute(
            `INSERT INTO evaluacion (id_cita, id_evaluador, id_evaluado, tipo_evaluacion, criterio_1, criterio_2, promedio_evaluacion, comentario)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [idCita, idEvaluador, idEvaluado, tipoEvaluacion, c1, c2, promedio, comentario]
        );

        await db.execute(
            `UPDATE usuario
             SET calificacion_promedio = (SELECT AVG(promedio_evaluacion) FROM evaluacion WHERE id_evaluado = ?),
                 total_resenas = (SELECT COUNT(*) FROM evaluacion WHERE id_evaluado = ?)
             WHERE id_usuario = ?`,
            [idEvaluado, idEvaluado, idEvaluado]
        );

        res.status(201).json({ ok: true });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ ok: false, mensaje: 'Ya calificaste esta asesoría.' });
        }
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function reportarComentario(req, res) {
    const idReportante = req.session.usuario.id_usuario;
    const idEvaluacion = Number(req.params.id);
    const motivo = typeof req.body.motivo === 'string' ? req.body.motivo.trim() : 'Lenguaje ofensivo o inapropiado';

    try {
        await db.execute('UPDATE evaluacion SET oculto = 1 WHERE id_evaluacion = ?', [idEvaluacion]);
        await db.execute(
            'INSERT INTO reportes (id_evaluacion, id_reportante, motivo) VALUES (?, ?, ?)',
            [idEvaluacion, idReportante, motivo]
        );
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

module.exports = {
    solicitarCita,
    aceptarCita,
    rechazarCita,
    proponerReprogramacion,
    responderReprogramacion,
    cancelarCita,
    cerrarCita,
    listarMisCitas,
    evaluarCita,
    reportarComentario
};
