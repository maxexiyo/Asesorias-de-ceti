const express = require('express');
const router = express.Router();
const citasController = require('../Controllers/CitasController');

router.get('/api/citas', citasController.listarMisCitas);
router.post('/api/citas', citasController.solicitarCita);
router.post('/api/citas/:id/aceptar', citasController.aceptarCita);
router.post('/api/citas/:id/rechazar', citasController.rechazarCita);
router.post('/api/citas/:id/reprogramar', citasController.proponerReprogramacion);
router.post('/api/citas/:id/reprogramar/responder', citasController.responderReprogramacion);
router.post('/api/citas/:id/cancelar', citasController.cancelarCita);
router.post('/api/citas/:id/cerrar', citasController.cerrarCita);
router.post('/api/citas/:id/evaluar', citasController.evaluarCita);
router.post('/api/evaluaciones/:id/reportar', citasController.reportarComentario);

module.exports = router;
