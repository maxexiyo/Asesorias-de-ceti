const express = require('express');
const router = express.Router();

const disponibilidadAlumnoController = require('../Controllers/DisponibilidadAlumnoController');

// solo los alumnos registran sus horas libres
router.get('/api/mi-horario', disponibilidadAlumnoController.listar);
router.post('/api/mi-horario', disponibilidadAlumnoController.crear);
router.delete('/api/mi-horario/:id', disponibilidadAlumnoController.borrar);
router.delete('/api/mi-horario', disponibilidadAlumnoController.borrarTodo);

module.exports = router;