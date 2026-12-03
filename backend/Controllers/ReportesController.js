const pool = require('../Configuracion/database');

const ReportesController = {
    estadisticasResumen: async (req, res) => {
        try {
            const [[totales]] = await pool.query(`
                SELECT
                    (SELECT COUNT(*) FROM usuario WHERE rol = 'Alumno' AND activo = 1) AS alumnos_activos,
                    (SELECT COUNT(*) FROM usuario WHERE rol = 'Asesor' AND activo = 1) AS asesores_activos,
                    (SELECT COUNT(*) FROM materia WHERE activa = 1) AS materias_activas,
                    (SELECT COUNT(*) FROM cita) AS total_citas,
                    (SELECT COUNT(*) FROM cita WHERE estado = 'Completada') AS citas_completadas,
                    (SELECT COUNT(*) FROM cita WHERE estado = 'Cancelada') AS citas_canceladas,
                    (SELECT COUNT(*) FROM cita WHERE estado = 'Pendiente') AS citas_pendientes,
                    (SELECT COUNT(*) FROM cita WHERE estado = 'Confirmada') AS citas_confirmadas
            `);

            const [rezago] = await pool.query(`
                SELECT m.id_materia, m.clave, m.nombre, m.indice_rezago,
                       COUNT(DISTINCT am.id_usuario) AS asesores,
                       COUNT(DISTINCT c.id_cita) AS citas
                FROM materia m
                LEFT JOIN asesor_materia am ON am.id_materia = m.id_materia
                LEFT JOIN cita c ON c.id_materia = m.id_materia
                WHERE m.activa = 1
                GROUP BY m.id_materia
                ORDER BY m.indice_rezago DESC, m.nombre ASC
            `);

            const [rankingAsesores] = await pool.query(`
                SELECT u.id_usuario, u.nombre, u.correo, u.calificacion_promedio, u.total_resenas,
                       COUNT(c.id_cita) AS sesiones_completadas
                FROM usuario u
                LEFT JOIN cita c ON c.id_asesor = u.id_usuario AND c.estado = 'Completada'
                WHERE u.rol = 'Asesor' AND u.activo = 1
                GROUP BY u.id_usuario
                ORDER BY u.calificacion_promedio DESC, sesiones_completadas DESC
                LIMIT 10
            `);

            const [bitacora] = await pool.query(`
                SELECT b.id_log, b.accion, b.detalle, b.fecha, u.nombre AS admin_nombre
                FROM bitacora_admin b
                JOIN usuario u ON u.id_usuario = b.id_admin
                ORDER BY b.fecha DESC
                LIMIT 50
            `);

            res.json({ ok: true, totales, rezago, rankingAsesores, bitacora });
        } catch (error) {
            console.error('Error en estadísticas:', error);
            res.status(500).json({ ok: false, error: 'Error del servidor' });
        }
    },

    exportarCsv: async (req, res) => {
        const { inicio, fin } = req.query;
        try {
            const conds = [];
            const vals = [];
            if (inicio) { conds.push('c.fecha >= ?'); vals.push(inicio); }
            if (fin) { conds.push('c.fecha <= ?'); vals.push(fin); }
            const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

            const [filas] = await pool.query(`
                SELECT c.id_cita, c.fecha, c.hora_inicio, c.hora_fin, c.modalidad, c.estado,
                       m.clave, m.nombre AS materia,
                       ua.nombre AS alumno, us.nombre AS asesor
                FROM cita c
                JOIN materia m ON m.id_materia = c.id_materia
                JOIN usuario ua ON ua.id_usuario = c.id_alumno
                JOIN usuario us ON us.id_usuario = c.id_asesor
                ${where}
                ORDER BY c.fecha DESC
            `, vals);

            const encabezados = 'ID,Fecha,Inicio,Fin,Modalidad,Estado,Clave,Materia,Alumno,Asesor\n';
            const lineas = filas.map(r => [
                r.id_cita,
                r.fecha instanceof Date ? r.fecha.toISOString().slice(0, 10) : r.fecha,
                r.hora_inicio,
                r.hora_fin,
                r.modalidad,
                r.estado,
                `"${String(r.clave).replace(/"/g, '""')}"`,
                `"${String(r.materia).replace(/"/g, '""')}"`,
                `"${String(r.alumno).replace(/"/g, '""')}"`,
                `"${String(r.asesor).replace(/"/g, '""')}"`
            ].join(',')).join('\n');

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="reporte_asesorias_ceti.csv"');
            res.send('\uFEFF' + encabezados + lineas);
        } catch (error) {
            res.status(500).json({ ok: false, error: 'Error al exportar CSV' });
        }
    },

    listarReportes: async (req, res) => {
        try {
            const [reportes] = await pool.query(`
                SELECT 
                    e.id_evaluacion,
                    e.comentario,
                    e.tipo_evaluacion,
                    u_evaluador.nombre AS evaluador_nombre,
                    u_evaluado.nombre AS evaluado_nombre,
                    m.nombre AS materia,
                    c.fecha AS fecha_cita,
                    e.criterio_1,
                    e.criterio_2,
                    e.promedio_evaluacion,
                    (SELECT COUNT(*) FROM reportes WHERE id_evaluacion = e.id_evaluacion) AS total_reportes,
                    r.fecha_reporte,
                    r.estado
                FROM reportes r
                JOIN evaluacion e ON r.id_evaluacion = e.id_evaluacion
                JOIN cita c ON e.id_cita = c.id_cita
                JOIN usuario u_evaluador ON e.id_evaluador = u_evaluador.id_usuario
                JOIN usuario u_evaluado ON e.id_evaluado = u_evaluado.id_usuario
                JOIN materia m ON c.id_materia = m.id_materia
                GROUP BY e.id_evaluacion
            `);
            res.json({ ok: true, reportes });
        } catch (error) {
            res.status(500).json({ ok: false, error: 'Error del servidor' });
        }
    },
    conservarComentario: async (req, res) => {
        const { id } = req.params;
        try {
            await pool.query('UPDATE reportes SET estado = "Conservado" WHERE id_evaluacion = ?', [id]);
            await pool.query('UPDATE evaluacion SET oculto = 0 WHERE id_evaluacion = ?', [id]);
            res.json({ ok: true });
        } catch (error) {
            res.status(500).json({ ok: false, error: 'Error del servidor' });
        }
    },
    eliminarComentario: async (req, res) => {
        const { id } = req.params;
        try {
            await pool.query('UPDATE reportes SET estado = "Eliminado" WHERE id_evaluacion = ?', [id]);
            await pool.query('UPDATE evaluacion SET comentario = NULL WHERE id_evaluacion = ?', [id]);
            res.json({ ok: true });
        } catch (error) {
            res.status(500).json({ ok: false, error: 'Error del servidor' });
        }
    }
};

module.exports = ReportesController;
