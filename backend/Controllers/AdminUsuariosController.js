const usuarioModel = require('../Models/UsuarioModel');
const { idUsuarioActual } = require('../Configuracion/usuarioActual');

const ROLES_BD = ['Alumno', 'Asesor', 'Admin'];

function idValido(valor) {
    const id = Number(valor);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function esMiCuenta(req, id) {
    return idUsuarioActual(req) === id;
}

// GET /api/admin/usuarios?q=texto&rol=Alumno
async function listar(req, res) {
    const texto = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const rol = ROLES_BD.includes(req.query.rol) ? req.query.rol : '';
    try {
        const usuarios = await usuarioModel.listar(texto, rol);
        res.json({ ok: true, usuarios: usuarios });
    } catch (error) {
        console.error('Error al listar usuarios:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// PUT /api/admin/usuarios/:id/rol   { rol: 'Asesor' }
async function cambiarRol(req, res) {
    const id = idValido(req.params.id);
    const rol = req.body.rol;
    if (!id || !ROLES_BD.includes(rol)) {
        return res.status(400).json({ ok: false, error: 'datos' });
    }
    if (esMiCuenta(req, id)) {
        return res.status(400).json({ ok: false, error: 'propia' });
    }
    try {
        const filas = await usuarioModel.cambiarRol(id, rol);
        if (!filas) return res.status(404).json({ ok: false, error: 'no_existe' });
        res.json({ ok: true });
    } catch (error) {
        console.error('Error al cambiar el rol:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// PUT /api/admin/usuarios/:id/activo   { activo: true | false }
async function cambiarActivo(req, res) {
    const id = idValido(req.params.id);
    if (!id || typeof req.body.activo !== 'boolean') {
        return res.status(400).json({ ok: false, error: 'datos' });
    }
    if (esMiCuenta(req, id)) {
        return res.status(400).json({ ok: false, error: 'propia' });
    }
    try {
        const filas = await usuarioModel.cambiarActivo(id, req.body.activo);
        if (!filas) return res.status(404).json({ ok: false, error: 'no_existe' });
        res.json({ ok: true });
    } catch (error) {
        console.error('Error al activar/desactivar:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// POST /api/admin/usuarios/:id/desbloquear
async function desbloquear(req, res) {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ ok: false, error: 'datos' });
    try {
        const filas = await usuarioModel.desbloquear(id);
        if (!filas) return res.status(404).json({ ok: false, error: 'no_existe' });
        res.json({ ok: true });
    } catch (error) {
        console.error('Error al desbloquear:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// DELETE /api/admin/usuarios/:id
async function eliminar(req, res) {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ ok: false, error: 'datos' });
    if (esMiCuenta(req, id)) {
        return res.status(400).json({ ok: false, error: 'propia' });
    }
    try {
        const filas = await usuarioModel.eliminar(id);
        if (!filas) return res.status(404).json({ ok: false, error: 'no_existe' });
        res.json({ ok: true });
    } catch (error) {
        // 1451 = tiene citas/evaluaciones ligadas
        if (error.errno === 1451) {
            return res.status(409).json({ ok: false, error: 'relacionado' });
        }
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

module.exports = { listar, cambiarRol, cambiarActivo, desbloquear, eliminar };
