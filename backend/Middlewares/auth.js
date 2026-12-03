const ROLES = ['alumno', 'asesor', 'admin'];

const INICIO_POR_ROL = {
    alumno: '/alumno/dashboard.html',
    asesor: '/asesor/asesor.html',
    admin: '/admin/admin.html'
};

function usuarioDeSesion(req) {
    return req.session && req.session.usuario ? req.session.usuario : null;
}

function crearGuardia(modo) {
    return function (...rolesPermitidos) {
        return function (req, res, next) {
            const usuario = usuarioDeSesion(req);

            if (!usuario) {
                if (modo === 'api') {
                    return res.status(401).json({ ok: false, error: 'sesion' });
                }
                return res.redirect('/login/login.html?error=sesion');
            }

            if (rolesPermitidos.length && !rolesPermitidos.includes(usuario.rol)) {
                if (modo === 'api') {
                    return res.status(403).json({ ok: false, error: 'permiso' });
                }
                return res.redirect(INICIO_POR_ROL[usuario.rol] || '/login/login.html');
            }

            if (modo === 'pagina') {
                res.set('Cache-Control', 'no-store');
            }
            next();
        };
    };
}

module.exports = {
    ROLES,
    INICIO_POR_ROL,
    usuarioDeSesion,
    protegerPagina: crearGuardia('pagina'),
    protegerApi: crearGuardia('api')
};
