const express = require('express');
const router = express.Router();

const matchController = require('../Controllers/MatchController');

// asesores que coinciden con las horas libres del alumno
router.get('/api/matches', matchController.listar);

module.exports = router;