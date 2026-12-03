const db = require('../Configuracion/database');

// busca un usuario por su correo
async function buscarPorCorreo(correo) {
    const sql = `
        SELECT id_usuario, nombre, codigo, correo, password_hash, rol, activo
        FROM usuario
        WHERE correo = ?
        LIMIT 1`;

    const [filas] = await db.execute(sql, [correo]);
    return filas[0];
}

// guarda un usuario nuevo y regresa su id
async function registrarUsuario(nombre, codigo, correo, passwordHash, rol) {
    const sql = `
        INSERT INTO usuario (nombre, codigo, correo, password_hash, rol)
        VALUES (?,?,?,?,?)`;

    const [resultado] = await db.execute(sql, [nombre, codigo, correo, passwordHash, rol]);
    return resultado.insertId;
}

// ---------- administración de usuarios (solo admin) ----------

// lista con filtros opcionales: texto (nombre/correo/código) y rol
async function listar(texto, rol) {
    const condiciones = [];
    const valores = [];
    if (texto) {
        condiciones.push('(nombre LIKE ? OR correo LIKE ? OR codigo LIKE ?)');
        const like = '%' + texto + '%';
        valores.push(like, like, like);
    }
    if (rol) {
        condiciones.push('rol = ?');
        valores.push(rol);
    }
    const donde = condiciones.length ? 'WHERE ' + condiciones.join(' AND ') : '';
    const [filas] = await db.execute(`
        SELECT id_usuario, nombre, codigo, correo, rol, activo, intentos_fallidos,
               (fecha_bloqueo IS NOT NULL AND fecha_bloqueo > NOW()) AS bloqueado,
               calificacion_promedio
        FROM usuario
        ${donde}
        ORDER BY nombre
        LIMIT 500`, valores);
    return filas;
}

async function cambiarRol(id, rol) {
    const [r] = await db.execute('UPDATE usuario SET rol = ? WHERE id_usuario = ?', [rol, id]);
    return r.affectedRows;
}

async function cambiarActivo(id, activo) {
    const [r] = await db.execute('UPDATE usuario SET activo = ? WHERE id_usuario = ?', [activo ? 1 : 0, id]);
    return r.affectedRows;
}

async function desbloquear(id) {
    const [r] = await db.execute(
        'UPDATE usuario SET intentos_fallidos = 0, fecha_bloqueo = NULL WHERE id_usuario = ?', [id]);
    return r.affectedRows;
}

async function eliminar(id) {
    const [r] = await db.execute('DELETE FROM usuario WHERE id_usuario = ?', [id]);
    return r.affectedRows;
}

module.exports = {
    buscarPorCorreo,
    registrarUsuario,
    listar,
    cambiarRol,
    cambiarActivo,
    desbloquear,
    eliminar
};