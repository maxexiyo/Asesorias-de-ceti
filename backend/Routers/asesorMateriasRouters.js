const express = require('express');
const router = express.Router();

const asesorMateriasController = require('../Controllers/AsesorMateriasController');

// solo los asesores eligen las materias que imparten
router.get('/api/mis-materias', asesorMateriasController.listar);
router.put('/api/mis-materias/:id', asesorMateriasController.agregar);
router.delete('/api/mis-materias/:id', asesorMateriasController.quitar);

module.exports = router;