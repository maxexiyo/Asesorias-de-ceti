const crypto = require('crypto');
const { idUsuarioActual } = require('../Configuracion/usuarioActual');
const bcrypt = require('bcryptjs');
const db = require('../Configuracion/database');

const INICIO_POR_ROL = {
    alumno: '/alumno/dashboard.html',
    asesor: '/asesor/asesor.html',
    admin: '/admin/admin.html'
};

const CETI_REGEX = /^[a-z0-9._%+-]+@ceti\.mx$/;
const NOMBRE_REGEX = /^[\p{L}][\p{L} .'-]{1,59}$/u;
const CODIGO_REGEX = /^[a-zA-Z0-9]{4,20}$/;
const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;

function limpiar(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

async function registrarUsuario(req, res) {
    const nombre = limpiar(req.body.nombre);
    const apellidos = limpiar(req.body.apellidos);
    const codigo = limpiar(req.body.codigo);
    const correo = limpiar(req.body.correo).toLowerCase();
    const carrera = limpiar(req.body.carrera) || null;
    const semestre = req.body.semestre ? Number(req.body.semestre) : null;
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const volver = '/registro/registro.html?error=';

    if (!NOMBRE_REGEX.test(nombre) || !NOMBRE_REGEX.test(apellidos)) {
        return res.redirect(volver + 'datos');
    }
    if (!CODIGO_REGEX.test(codigo)) {
        return res.redirect(volver + 'codigo');
    }
    if (!CETI_REGEX.test(correo)) {
        return res.redirect(volver + 'dominio');
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return res.redirect(volver + 'password');
    }

    try {
        const [duplicados] = await db.execute(
            'SELECT id_usuario FROM usuario WHERE correo = ? OR codigo = ? LIMIT 1',
            [correo, codigo]
        );
        if (duplicados.length > 0) {
            return res.redirect(volver + 'existe');
        }

        const nombreCompleto = `${nombre} ${apellidos}`;
        const hash = await bcrypt.hash(password, 12);
        const tokenVerificacion = crypto.randomBytes(24).toString('hex');

        await db.execute(
            `INSERT INTO usuario (nombre, codigo, correo, password_hash, rol, carrera, semestre, token_verificacion)
             VALUES (?, ?, ?, ?, 'Alumno', ?, ?, ?)`,
            [nombreCompleto, codigo, correo, hash, carrera, semestre, tokenVerificacion]
        );

        res.redirect('/login/login.html?registro=ok');
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.redirect(volver + 'servidor');
    }
}

async function iniciarSesion(req, res) {
    const correo = limpiar(req.body.correo).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!correo || !password || !CETI_REGEX.test(correo)) {
        return res.status(401).json({ ok: false, error: 'credenciales' });
    }

    try {
        const [filas] = await db.execute(
            `SELECT id_usuario, nombre, codigo, correo, password_hash, rol, carrera, semestre, foto_url,
                    activo, intentos_fallidos, fecha_bloqueo
             FROM usuario WHERE correo = ? LIMIT 1`,
            [correo]
        );
        const usuario = filas[0];

        if (!usuario) {
            return res.status(401).json({ ok: false, error: 'credenciales' });
        }

        if (usuario.fecha_bloqueo && new Date(usuario.fecha_bloqueo) > new Date()) {
            return res.status(423).json({ ok: false, error: 'bloqueado' });
        }

        const coincide = await bcrypt.compare(password, usuario.password_hash);
        if (!coincide) {
            const nuevosIntentos = (usuario.intentos_fallidos || 0) + 1;
            if (nuevosIntentos >= MAX_INTENTOS) {
                await db.execute(
                    `UPDATE usuario SET intentos_fallidos = ?, fecha_bloqueo = DATE_ADD(NOW(), INTERVAL ? MINUTE)
                     WHERE id_usuario = ?`,
                    [nuevosIntentos, MINUTOS_BLOQUEO, usuario.id_usuario]
                );
                return res.status(423).json({ ok: false, error: 'bloqueado' });
            }
            await db.execute(
                'UPDATE usuario SET intentos_fallidos = ? WHERE id_usuario = ?',
                [nuevosIntentos, usuario.id_usuario]
            );
            return res.status(401).json({ ok: false, error: 'credenciales' });
        }

        if (usuario.activo === 0) {
            return res.status(403).json({ ok: false, error: 'desactivada' });
        }

        await db.execute(
            'UPDATE usuario SET intentos_fallidos = 0, fecha_bloqueo = NULL WHERE id_usuario = ?',
            [usuario.id_usuario]
        );

        const datosUsuario = {
            id_usuario: usuario.id_usuario,
            nombre: usuario.nombre,
            codigo: usuario.codigo,
            correo: usuario.correo,
            carrera: usuario.carrera,
            semestre: usuario.semestre,
            rol: usuario.rol.toLowerCase()
        };

        res.json({
            ok: true,
            destino: INICIO_POR_ROL[datosUsuario.rol] || '/login/login.html',
            usuario: datosUsuario
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function solicitarRecuperacion(req, res) {
    const correo = limpiar(req.body.correo).toLowerCase();
    if (!CETI_REGEX.test(correo)) {
        return res.status(400).json({ ok: false, error: 'dominio' });
    }
    try {
        const token = crypto.randomBytes(24).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        await db.execute(
            `UPDATE usuario SET token_recuperacion = ?, token_expira = DATE_ADD(NOW(), INTERVAL 30 MINUTE)
             WHERE correo = ?`,
            [tokenHash, correo]
        );
        res.json({ ok: true, mensaje: 'Token generado para restablecer contraseña.', token_dev: token });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function restablecerPassword(req, res) {
    const token = limpiar(req.body.token);
    const nuevaPassword = typeof req.body.password === 'string' ? req.body.password : '';
    if (!token || nuevaPassword.length < 8 || !/[A-Za-z]/.test(nuevaPassword) || !/\d/.test(nuevaPassword)) {
        return res.status(400).json({ ok: false, error: 'datos' });
    }
    try {
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const [filas] = await db.execute(
            'SELECT id_usuario FROM usuario WHERE token_recuperacion = ? AND token_expira > NOW() LIMIT 1',
            [tokenHash]
        );
        if (!filas.length) {
            return res.status(400).json({ ok: false, error: 'token_invalido' });
        }
        const hash = await bcrypt.hash(nuevaPassword, 12);
        await db.execute(
            `UPDATE usuario SET password_hash = ?, token_recuperacion = NULL, token_expira = NULL,
             intentos_fallidos = 0, fecha_bloqueo = NULL WHERE id_usuario = ?`,
            [hash, filas[0].id_usuario]
        );
        res.json({ ok: true });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function obtenerPerfil(req, res) {
    const id = idUsuarioActual(req);
    if (!id) {
        return res.status(401).json({ ok: false, error: 'sesion' });
    }
    try {
        const [filas] = await db.execute(
            `SELECT id_usuario, nombre, codigo, correo, rol, carrera, semestre, foto_url,
                    calificacion_promedio, total_resenas, en_pausa
             FROM usuario WHERE id_usuario = ? LIMIT 1`,
            [id]
        );
        if (!filas.length) return res.status(404).json({ ok: false });
        const u = filas[0];
        u.rol = u.rol.toLowerCase();
        res.json({ ok: true, usuario: u });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

async function actualizarPerfil(req, res) {
    const id = idUsuarioActual(req);
    if (!id) {
        return res.status(401).json({ ok: false, error: 'sesion' });
    }
    const nombre = limpiar(req.body.nombre);
    const carrera = limpiar(req.body.carrera) || null;
    const semestre = req.body.semestre ? Number(req.body.semestre) : null;
    const foto = typeof req.body.foto_url === 'string' ? req.body.foto_url : undefined;

    if (nombre.length < 3) {
        return res.status(400).json({ ok: false, mensaje: 'El nombre debe tener al menos 3 caracteres.' });
    }
    if (foto && !foto.startsWith('data:image/jpeg') && !foto.startsWith('data:image/png')) {
        return res.status(400).json({ ok: false, mensaje: 'Solo se permiten imágenes JPG o PNG.' });
    }

    try {
        if (foto !== undefined) {
            await db.execute(
                'UPDATE usuario SET nombre = ?, carrera = ?, semestre = ?, foto_url = ? WHERE id_usuario = ?',
                [nombre, carrera, semestre, foto || null, id]
            );
        } else {
            await db.execute(
                'UPDATE usuario SET nombre = ?, carrera = ?, semestre = ? WHERE id_usuario = ?',
                [nombre, carrera, semestre, id]
            );
        }
        res.json({ ok: true, usuario: { nombre, carrera, semestre } });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// Revisa que el id que manda el frontend sea de un usuario real y activo
async function obtenerSesion(req, res) {
    const id = idUsuarioActual(req);
    if (!id) {
        return res.status(401).json({ ok: false, error: 'sesion' });
    }
    try {
        const [filas] = await db.execute(
            `SELECT id_usuario, nombre, codigo, correo, rol, carrera, semestre, activo
             FROM usuario WHERE id_usuario = ? LIMIT 1`,
            [id]
        );
        if (!filas.length || filas[0].activo === 0) {
            return res.status(401).json({ ok: false, error: 'sesion' });
        }
        const u = filas[0];
        res.json({
            ok: true,
            usuario: {
                id_usuario: u.id_usuario,
                nombre: u.nombre,
                codigo: u.codigo,
                correo: u.correo,
                carrera: u.carrera,
                semestre: u.semestre,
                rol: u.rol.toLowerCase()
            }
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'servidor' });
    }
}

// La sesión vive en el navegador (sessionStorage); el frontend la borra al salir
function cerrarSesion(req, res) {
    res.json({ ok: true });
}

module.exports = {
    registrarUsuario,
    iniciarSesion,
    solicitarRecuperacion,
    restablecerPassword,
    obtenerPerfil,
    actualizarPerfil,
    obtenerSesion,
    cerrarSesion
};
