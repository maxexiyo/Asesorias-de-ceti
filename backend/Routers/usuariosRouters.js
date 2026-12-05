const express = require('express');
const router = express.Router();

const usuariosController = require('../Controllers/UsuariosController');
const adminUsuariosController = require('../Controllers/AdminUsuariosController');

router.post('/registro', usuariosController.registrarUsuario);
router.post('/api/login', usuariosController.iniciarSesion);
router.post('/api/recuperar', usuariosController.solicitarRecuperacion);
router.post('/api/restablecer', usuariosController.restablecerPassword);

router.get('/api/me', usuariosController.obtenerSesion);
router.get('/api/perfil', usuariosController.obtenerPerfil);
router.put('/api/perfil', usuariosController.actualizarPerfil);
router.post('/api/logout', usuariosController.cerrarSesion);

router.get('/api/admin/usuarios', adminUsuariosController.listar);
router.put('/api/admin/usuarios/:id/rol', adminUsuariosController.cambiarRol);
router.put('/api/admin/usuarios/:id/activo', adminUsuariosController.cambiarActivo);
router.post('/api/admin/usuarios/:id/desbloquear', adminUsuariosController.desbloquear);
router.delete('/api/admin/usuarios/:id', adminUsuariosController.eliminar);

module.exports = router;
