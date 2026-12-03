const express = require('express');
const router = express.Router();
const citasController = require('../Controllers/CitasController');
const { ROLES, protegerApi } = require('../Middlewares/auth');

router.get('/api/citas', protegerApi('alumno', 'asesor'), citasController.listarMisCitas);
router.post('/api/citas', protegerApi('alumno'), citasController.solicitarCita);
router.post('/api/citas/:id/aceptar', protegerApi('asesor'), citasController.aceptarCita);
router.post('/api/citas/:id/rechazar', protegerApi('asesor'), citasController.rechazarCita);
router.post('/api/citas/:id/reprogramar', protegerApi('alumno', 'asesor'), citasController.proponerReprogramacion);
router.post('/api/citas/:id/reprogramar/responder', protegerApi('alumno', 'asesor'), citasController.responderReprogramacion);
router.post('/api/citas/:id/cancelar', protegerApi('alumno', 'asesor'), citasController.cancelarCita);
router.post('/api/citas/:id/cerrar', protegerApi('asesor'), citasController.cerrarCita);
router.post('/api/citas/:id/evaluar', protegerApi('alumno', 'asesor'), citasController.evaluarCita);
router.post('/api/evaluaciones/:id/reportar', protegerApi(...ROLES), citasController.reportarComentario);

module.exports = router;
