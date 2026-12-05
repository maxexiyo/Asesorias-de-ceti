const express = require('express');
const router = express.Router();

const disponibilidadController = require('../Controllers/DisponibilidadController');

// solo los asesores publican su disponibilidad semanal
router.get('/api/disponibilidad', disponibilidadController.listar);
router.post('/api/disponibilidad', disponibilidadController.crear);
router.put('/api/disponibilidad/:id', disponibilidadController.editar);
router.delete('/api/disponibilidad/:id', disponibilidadController.borrar);
router.delete('/api/disponibilidad', disponibilidadController.borrarTodo);

module.exports = router;