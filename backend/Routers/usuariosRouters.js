const express = require('express');
const router = express.Router();

const usuariosController = require('../Controllers/UsuariosController');
const adminUsuariosController = require('../Controllers/AdminUsuariosController');
const { ROLES, protegerApi } = require('../Middlewares/auth');

router.post('/registro', usuariosController.registrarUsuario);
router.post('/api/login', usuariosController.iniciarSesion);
router.post('/api/recuperar', usuariosController.solicitarRecuperacion);
router.post('/api/restablecer', usuariosController.restablecerPassword);

router.get('/api/me', protegerApi(...ROLES), usuariosController.obtenerSesion);
router.get('/api/perfil', protegerApi(...ROLES), usuariosController.obtenerPerfil);
router.put('/api/perfil', protegerApi(...ROLES), usuariosController.actualizarPerfil);
router.post('/api/logout', usuariosController.cerrarSesion);

router.get('/api/admin/usuarios', protegerApi('admin'), adminUsuariosController.listar);
router.put('/api/admin/usuarios/:id/rol', protegerApi('admin'), adminUsuariosController.cambiarRol);
router.put('/api/admin/usuarios/:id/activo', protegerApi('admin'), adminUsuariosController.cambiarActivo);
router.post('/api/admin/usuarios/:id/desbloquear', protegerApi('admin'), adminUsuariosController.desbloquear);
router.delete('/api/admin/usuarios/:id', protegerApi('admin'), adminUsuariosController.eliminar);

module.exports = router;
