const express = require('express');
const router = express.Router();

const materiasController = require('../Controllers/MateriasController');

// catálogo de materias con buscador (cualquier usuario con sesión)
router.get('/api/materias', materiasController.listarMaterias);

// administrar el catálogo (solo administrador)
router.post('/api/materias', materiasController.crearMateria);
router.put('/api/materias/:id', materiasController.actualizarMateria);
router.delete('/api/materias/:id', materiasController.eliminarMateria);

module.exports = router;
