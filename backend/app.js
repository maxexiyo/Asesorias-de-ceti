const express = require('express');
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

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '5mb' }));

const frontend = path.join(__dirname, '../frontend');

app.use('/login', express.static(path.join(frontend, 'login')));
app.use('/registro', express.static(path.join(frontend, 'registro')));
app.use('/compartido', express.static(path.join(frontend, 'compartido')));
app.use('/materias', express.static(path.join(frontend, 'materias')));
app.use('/perfil', express.static(path.join(frontend, 'perfil')));
app.use('/asesor', express.static(path.join(frontend, 'asesor')));
app.use('/alumno', express.static(path.join(frontend, 'alumno')));
app.use('/admin', express.static(path.join(frontend, 'admin')));

app.use(usuariosRouters);
app.use(materiasRouters);
app.use(disponibilidadRouters);
app.use(asesorMateriasRouters);
app.use(disponibilidadAlumnoRouters);
app.use(matchRouters);
app.use(citasRouters);
app.use(reportesRouters);

// Siempre se entra por el login; las páginas revisan la sesión en el navegador
app.get('/', (req, res) => {
    res.redirect('/login/login.html');
});

app.listen(process.env.PORT || 3000, () => {
    console.log('Servidor ejecutandose en el puerto ' + (process.env.PORT || 3000));
});

module.exports = app;
