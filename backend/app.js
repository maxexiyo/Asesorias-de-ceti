const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const path = require('path');

require('dotenv').config();

const usuariosRouters = require('./Routers/usuariosRouters');
const materiasRouters = require('./Routers/materiasRouters');
const disponibilidadRouters = require('./Routers/disponibilidadRouters');
const asesorMateriasRouters = require('./Routers/asesorMateriasRouters');
const disponibilidadAlumnoRouters = require('./Routers/disponibilidadAlumnoRouters');
const matchRouters = require('./Routers/matchRouters');
const citasRouters = require('./Routers/citasRouters');
const reportesRouters = require('./Routers/reportesRouters');
const { ROLES, INICIO_POR_ROL, usuarioDeSesion, protegerPagina } = require('./Middlewares/auth');

const app = express();

const INACTIVIDAD_MS = 30 * 60 * 1000;
const produccion = process.env.NODE_ENV === 'production';

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '5mb' }));

app.use(session({
    name: 'sid',
    secret: crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: produccion,
        maxAge: INACTIVIDAD_MS
    }
}));

const frontend = path.join(__dirname, '../frontend');

app.use('/login', express.static(path.join(frontend, 'login')));
app.use('/registro', express.static(path.join(frontend, 'registro')));
app.use('/compartido', express.static(path.join(frontend, 'compartido')));

app.use('/materias', protegerPagina(...ROLES), express.static(path.join(frontend, 'materias')));
app.use('/perfil', protegerPagina(...ROLES), express.static(path.join(frontend, 'perfil')));
app.use('/asesor', protegerPagina('asesor'), express.static(path.join(frontend, 'asesor')));
app.use('/alumno', protegerPagina('alumno'), express.static(path.join(frontend, 'alumno')));
app.use('/admin', protegerPagina('admin'), express.static(path.join(frontend, 'admin')));

app.use(usuariosRouters);
app.use(materiasRouters);
app.use(disponibilidadRouters);
app.use(asesorMateriasRouters);
app.use(disponibilidadAlumnoRouters);
app.use(matchRouters);
app.use(citasRouters);
app.use(reportesRouters);

app.get('/', (req, res) => {
    const usuario = usuarioDeSesion(req);
    res.redirect(usuario ? INICIO_POR_ROL[usuario.rol] : '/login/login.html');
});

app.listen(process.env.PORT || 3000, () => {
    console.log('Servidor ejecutandose en el puerto ' + (process.env.PORT || 3000));
});

module.exports = app;
