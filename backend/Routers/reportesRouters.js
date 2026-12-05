const express = require('express');
const router = express.Router();
const ReportesController = require('../Controllers/ReportesController');

router.get('/api/admin/estadisticas', ReportesController.estadisticasResumen);
router.get('/api/admin/exportar-csv', ReportesController.exportarCsv);
router.get('/api/admin/reportes', ReportesController.listarReportes);
router.post('/api/admin/reportes/:id/conservar', ReportesController.conservarComentario);
router.delete('/api/admin/reportes/:id', ReportesController.eliminarComentario);

module.exports = router;
