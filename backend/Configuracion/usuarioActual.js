// Devuelve el id del usuario que hizo la petición.
// El frontend lo manda en el encabezado "x-usuario-id" después de iniciar sesión.
// (La validación real de seguridad se verá el siguiente semestre.)
function idUsuarioActual(req) {
    return Number(req.get('x-usuario-id')) || 0;
}

module.exports = { idUsuarioActual };
