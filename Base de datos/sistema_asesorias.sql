-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 03-12-2026 a las 02:34:25
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sistema_asesorias`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `asesor_materia`
--

CREATE TABLE `asesor_materia` (
  `id_usuario` int(11) NOT NULL,
  `id_materia` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `asesor_materia`
--

INSERT INTO `asesor_materia` (`id_usuario`, `id_materia`) VALUES
(2, 42),
(2, 48);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `bitacora_admin`
--

CREATE TABLE `bitacora_admin` (
  `id_log` int(11) NOT NULL,
  `id_admin` int(11) NOT NULL,
  `accion` varchar(100) NOT NULL,
  `detalle` varchar(255) NOT NULL,
  `fecha` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cita`
--

CREATE TABLE `cita` (
  `id_cita` int(11) NOT NULL,
  `id_alumno` int(11) NOT NULL,
  `id_asesor` int(11) NOT NULL,
  `id_materia` int(11) NOT NULL,
  `fecha` date NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `modalidad` enum('Presencial','Virtual') NOT NULL DEFAULT 'Presencial',
  `ubicacion_o_enlace` varchar(255) DEFAULT NULL,
  `tema` varchar(255) DEFAULT NULL,
  `estado` enum('Pendiente','Confirmada','Rechazada','Pendiente_Confirmacion','Cancelada','Completada') NOT NULL DEFAULT 'Pendiente',
  `propuesta_fecha` date DEFAULT NULL,
  `propuesta_inicio` time DEFAULT NULL,
  `propuesta_fin` time DEFAULT NULL,
  `propuesta_por` int(11) DEFAULT NULL,
  `cancelada_por` int(11) DEFAULT NULL,
  `motivo_cancelacion` varchar(255) DEFAULT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT current_timestamp(),
  `fecha_actualizacion` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `cita`
--

INSERT INTO `cita` (`id_cita`, `id_alumno`, `id_asesor`, `id_materia`, `fecha`, `hora_inicio`, `hora_fin`, `modalidad`, `ubicacion_o_enlace`, `tema`, `estado`, `propuesta_fecha`, `propuesta_inicio`, `propuesta_fin`, `propuesta_por`, `cancelada_por`, `motivo_cancelacion`, `fecha_creacion`, `fecha_actualizacion`) VALUES
(1, 1, 2, 42, '2026-12-06', '07:00:00', '09:30:00', 'Presencial', 'Edificio B - Sala de Asesorías', 'Sobre el JS', 'Confirmada', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-02 19:18:34', '2026-12-02 19:19:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `disponibilidad`
--

CREATE TABLE `disponibilidad` (
  `id_disponibilidad` int(11) NOT NULL,
  `id_asesor` int(11) NOT NULL,
  `dia` enum('Lunes','Martes','Miercoles','Jueves','Viernes') NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `modalidad` enum('Presencial','Virtual') NOT NULL DEFAULT 'Presencial',
  `ubicacion` varchar(120) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `disponibilidad`
--

INSERT INTO `disponibilidad` (`id_disponibilidad`, `id_asesor`, `dia`, `hora_inicio`, `hora_fin`, `modalidad`, `ubicacion`, `activo`) VALUES
(1, 2, 'Lunes', '07:00:00', '09:30:00', 'Presencial', NULL, 1),
(2, 2, 'Miercoles', '10:20:00', '11:00:00', 'Presencial', NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `disponibilidad_alumno`
--

CREATE TABLE `disponibilidad_alumno` (
  `id_disponibilidad` int(11) NOT NULL,
  `id_alumno` int(11) NOT NULL,
  `dia` enum('Lunes','Martes','Miercoles','Jueves','Viernes') NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `disponibilidad_alumno`
--

INSERT INTO `disponibilidad_alumno` (`id_disponibilidad`, `id_alumno`, `dia`, `hora_inicio`, `hora_fin`) VALUES
(1, 1, 'Lunes', '07:00:00', '09:30:00'),
(2, 1, 'Miercoles', '10:20:00', '11:00:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `evaluacion`
--

CREATE TABLE `evaluacion` (
  `id_evaluacion` int(11) NOT NULL,
  `id_cita` int(11) NOT NULL,
  `id_evaluador` int(11) NOT NULL,
  `id_evaluado` int(11) NOT NULL,
  `tipo_evaluacion` enum('Alumno_a_Asesor','Asesor_a_Alumno') NOT NULL,
  `criterio_1` tinyint(4) NOT NULL,
  `criterio_2` tinyint(4) NOT NULL,
  `promedio_evaluacion` decimal(3,2) NOT NULL,
  `comentario` varchar(500) DEFAULT NULL,
  `oculto` tinyint(1) NOT NULL DEFAULT 0,
  `fecha` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_citas`
--

CREATE TABLE `historial_citas` (
  `id_historial` int(11) NOT NULL,
  `id_cita` int(11) NOT NULL,
  `estado_anterior` varchar(30) DEFAULT NULL,
  `estado_nuevo` varchar(30) NOT NULL,
  `fecha_anterior` date DEFAULT NULL,
  `hora_anterior` time DEFAULT NULL,
  `fecha_nueva` date DEFAULT NULL,
  `hora_nueva` time DEFAULT NULL,
  `id_usuario` int(11) NOT NULL,
  `fecha_cambio` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `historial_citas`
--

INSERT INTO `historial_citas` (`id_historial`, `id_cita`, `estado_anterior`, `estado_nuevo`, `fecha_anterior`, `hora_anterior`, `fecha_nueva`, `hora_nueva`, `id_usuario`, `fecha_cambio`) VALUES
(1, 1, NULL, 'Pendiente', NULL, NULL, '2026-12-06', '07:00:00', 1, '2026-12-02 19:18:34'),
(2, 1, 'Pendiente', 'Confirmada', NULL, NULL, NULL, NULL, 2, '2026-12-02 19:19:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `materia`
--

CREATE TABLE `materia` (
  `id_materia` int(11) NOT NULL,
  `clave` varchar(20) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `carrera` varchar(80) DEFAULT 'General',
  `area_academica` varchar(80) DEFAULT 'Básicas',
  `semestre` tinyint(4) DEFAULT 1,
  `indice_rezago` decimal(5,2) DEFAULT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `materia`
--

INSERT INTO `materia` (`id_materia`, `clave`, `nombre`, `descripcion`, `carrera`, `area_academica`, `semestre`, `indice_rezago`, `activa`) VALUES
(1, 'FDS', 'Fundamentos de Desarrollo de Software', NULL, 'General', 'Básicas', 1, NULL, 1),
(2, 'PM-1', 'Pensamiento Matemático I', NULL, 'General', 'Básicas', 1, NULL, 1),
(3, 'LC-1', 'Lengua y Comunicación I', NULL, 'General', 'Básicas', 1, NULL, 1),
(4, 'CD-1', 'Cultura Digital I', NULL, 'General', 'Básicas', 1, NULL, 1),
(5, 'CS-1', 'Ciencias Sociales I', NULL, 'General', 'Básicas', 1, NULL, 1),
(6, 'HUMA-1', 'Humanidades I', NULL, 'General', 'Básicas', 1, NULL, 1),
(7, 'TE-1', 'Temas de Electrónica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(8, 'INGL-1', 'Inglés I', NULL, 'General', 'Básicas', 1, NULL, 1),
(9, 'PE', 'Programación Estructurada', NULL, 'General', 'Básicas', 1, NULL, 1),
(10, 'PM-2', 'Pensamiento Matemático II', NULL, 'General', 'Básicas', 1, NULL, 1),
(11, 'LC-2', 'Lengua y Comunicación II', NULL, 'General', 'Básicas', 1, NULL, 1),
(12, 'CD-2', 'Cultura Digital II', NULL, 'General', 'Básicas', 1, NULL, 1),
(13, 'CS-2', 'Ciencias Sociales II', NULL, 'General', 'Básicas', 1, NULL, 1),
(14, 'CEIM', 'Conservación de la Energía y sus Interacciones con la Materia', NULL, 'General', 'Básicas', 1, NULL, 1),
(15, 'TE-2', 'Temas de Electrónica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(16, 'INGL-2', 'Inglés II', NULL, 'General', 'Básicas', 1, NULL, 1),
(17, 'POO-1', 'Programación Orientada a Objetos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(18, 'IR-1', 'Infraestructura de Redes I', NULL, 'General', 'Básicas', 1, NULL, 1),
(19, 'SD-1', 'Sistemas Digitales I', NULL, 'General', 'Básicas', 1, NULL, 1),
(20, 'TE-3', 'Temas de Electrónica III', NULL, 'General', 'Básicas', 1, NULL, 1),
(21, 'PM-3', 'Pensamiento Matemático III', NULL, 'General', 'Básicas', 1, NULL, 1),
(22, 'LC-3', 'Lengua y Comunicación III', NULL, 'General', 'Básicas', 1, NULL, 1),
(23, 'PFH-2', 'Pensamiento Filosófico y Humanidades II', NULL, 'General', 'Básicas', 1, NULL, 1),
(24, 'CNE-3', 'Ciencias Naturales y Experimentales III', NULL, 'General', 'Básicas', 1, NULL, 1),
(25, 'POO-2', 'Programación Orientada a Objetos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(26, 'IR-2', 'Infraestructura de Redes II', NULL, 'General', 'Básicas', 1, NULL, 1),
(27, 'SD-2', 'Sistemas Digitales II', NULL, 'General', 'Básicas', 1, NULL, 1),
(28, 'TSM-1', 'Temas Selectos de Matemáticas I', NULL, 'General', 'Básicas', 1, NULL, 1),
(29, 'CS-3', 'Ciencias Sociales III', NULL, 'General', 'Básicas', 1, NULL, 1),
(30, 'CH-1', 'Conciencia Histórica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(31, 'RQ', 'Reacciones Químicas', NULL, 'General', 'Básicas', 1, NULL, 1),
(32, 'INGL-4', 'Inglés IV', NULL, 'General', 'Básicas', 1, NULL, 1),
(33, 'MMDS-1', 'Modelos y Métodos de Desarrollo de Software I', NULL, 'General', 'Básicas', 1, NULL, 1),
(34, 'BD-1', 'Base de Datos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(35, 'AOC', 'Arquitectura y Organización de Computadoras', NULL, 'General', 'Básicas', 1, NULL, 1),
(36, 'SO', 'Sistemas Operativos', NULL, 'General', 'Básicas', 1, NULL, 1),
(37, 'TSM-2', 'Temas Selectos de Matemáticas II', NULL, 'General', 'Básicas', 1, NULL, 1),
(38, 'CH-2', 'Conciencia Histórica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(39, 'INGL-5', 'Inglés V', NULL, 'General', 'Básicas', 1, NULL, 1),
(40, 'MMDS-2', 'Modelos y Métodos de Desarrollo de Software II', NULL, 'General', 'Básicas', 1, NULL, 1),
(41, 'BD-2', 'Base de Datos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(42, 'PW-1', 'Programación Web I', NULL, 'General', 'Básicas', 1, NULL, 1),
(43, 'PM-1B', 'Programación Móvil I', NULL, 'General', 'Básicas', 1, NULL, 1),
(44, 'SE-1', 'Sistemas Embebidos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(45, 'PFH-3', 'Pensamiento Filosófico y Humanidades III', NULL, 'General', 'Básicas', 1, NULL, 1),
(46, 'CH-3', 'Conciencia Histórica III', NULL, 'General', 'Básicas', 1, NULL, 1),
(47, 'PI-1', 'Proyecto Integrador I', NULL, 'General', 'Básicas', 1, NULL, 1),
(48, 'PW-2', 'Programación Web II', NULL, 'General', 'Básicas', 1, NULL, 1),
(49, 'PM-2B', 'Programación Móvil II', NULL, 'General', 'Básicas', 1, NULL, 1),
(50, 'SE-2', 'Sistemas Embebidos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(51, 'SCM', 'Sistemas de Control y Medición', NULL, 'General', 'Básicas', 1, NULL, 1),
(52, 'CIBE', 'Ciberseguridad', NULL, 'General', 'Básicas', 1, NULL, 1),
(53, 'PI-2', 'Proyecto Integrador II', NULL, 'General', 'Básicas', 1, NULL, 1),
(54, 'AI', 'Aplicaciones Inteligentes', NULL, 'General', 'Básicas', 1, NULL, 1),
(55, 'PCD', 'Principios de Ciencia de Datos', NULL, 'General', 'Básicas', 1, NULL, 1),
(56, 'PA-2', 'Programación Avanzada II', NULL, 'General', 'Básicas', 1, NULL, 1),
(57, 'FDV', 'Fundamentos de Desarrollo de Videojuegos', NULL, 'General', 'Básicas', 1, NULL, 1),
(58, 'SS', 'Seguridad en Software', NULL, 'General', 'Básicas', 1, NULL, 1),
(59, 'ELEC-1', 'Electrónica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(60, 'METR', 'Metrología', NULL, 'General', 'Básicas', 1, NULL, 1),
(61, 'PF-1', 'Pensamiento Filosófico I', NULL, 'General', 'Básicas', 1, NULL, 1),
(62, 'ELEC-2', 'Electrónica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(63, 'II', 'Instrumentación Industrial', NULL, 'General', 'Básicas', 1, NULL, 1),
(64, 'DAC', 'Dibujo Asistido por Computadora', NULL, 'General', 'Básicas', 1, NULL, 1),
(65, 'CE', 'Conservación de la Energía', NULL, 'General', 'Básicas', 1, NULL, 1),
(66, 'ELEC-3', 'Electrónica III', NULL, 'General', 'Básicas', 1, NULL, 1),
(67, 'LI', 'Laboratorio de Instrumentación', NULL, 'General', 'Básicas', 1, NULL, 1),
(68, 'AUTO', 'Automatización', NULL, 'General', 'Básicas', 1, NULL, 1),
(69, 'HUMA-2', 'Humanidades II', NULL, 'General', 'Básicas', 1, NULL, 1),
(70, 'EI', 'Ecosistemas e Interacciones', NULL, 'General', 'Básicas', 1, NULL, 1),
(71, 'ED', 'Electrónica Digital', NULL, 'General', 'Básicas', 1, NULL, 1),
(72, 'EIB', 'Electricidad Industrial', NULL, 'General', 'Básicas', 1, NULL, 1),
(73, 'EP', 'Electrónica de Potencia', NULL, 'General', 'Básicas', 1, NULL, 1),
(74, 'ME', 'Máquinas Eléctricas', NULL, 'General', 'Básicas', 1, NULL, 1),
(75, 'MECA', 'Mecanismos', NULL, 'General', 'Básicas', 1, NULL, 1),
(76, 'PID', 'Procesamiento de Imágenes Digitales', NULL, 'General', 'Básicas', 1, NULL, 1),
(77, 'ST', 'Sistemas Térmicos', NULL, 'General', 'Básicas', 1, NULL, 1),
(78, 'MICR-1', 'Microcontroladores I', NULL, 'General', 'Básicas', 1, NULL, 1),
(79, 'TC', 'Teoría de Control', NULL, 'General', 'Básicas', 1, NULL, 1),
(80, 'NEUM', 'Neumática', NULL, 'General', 'Básicas', 1, NULL, 1),
(81, 'SM', 'Sistemas Mecatrónicos', NULL, 'General', 'Básicas', 1, NULL, 1),
(82, 'TSM-3', 'Temas Selectos de Matemáticas III', NULL, 'General', 'Básicas', 1, NULL, 1),
(83, 'HUMA-3', 'Humanidades III', NULL, 'General', 'Básicas', 1, NULL, 1),
(84, 'INGL-6', 'Inglés VI', NULL, 'General', 'Básicas', 1, NULL, 1),
(85, 'MICR-2', 'Microcontroladores II', NULL, 'General', 'Básicas', 1, NULL, 1),
(86, 'CLP-1', 'Controladores Lógicos Programables (PLC I)', NULL, 'General', 'Básicas', 1, NULL, 1),
(87, 'LC', 'Laboratorio de Controladores', NULL, 'General', 'Básicas', 1, NULL, 1),
(88, 'RM', 'Robótica Móvil', NULL, 'General', 'Básicas', 1, NULL, 1),
(89, 'IV', 'Instrumentación Virtual', NULL, 'General', 'Básicas', 1, NULL, 1),
(90, 'DSI', 'Domótica y Sistemas Inteligentes', NULL, 'General', 'Básicas', 1, NULL, 1),
(91, 'HIDR', 'Hidráulica', NULL, 'General', 'Básicas', 1, NULL, 1),
(92, 'RI', 'Robótica Industrial', NULL, 'General', 'Básicas', 1, NULL, 1),
(93, 'CP', 'Control de Procesos', NULL, 'General', 'Básicas', 1, NULL, 1),
(94, 'IP', 'Instrumentación de Procesos', NULL, 'General', 'Básicas', 1, NULL, 1),
(95, 'CLP-2', 'Controladores Lógicos Programables II', NULL, 'General', 'Básicas', 1, NULL, 1),
(96, 'RIB', 'Redes Industriales', NULL, 'General', 'Básicas', 1, NULL, 1),
(97, 'LCB', 'Laboratorio de Calibración', NULL, 'General', 'Básicas', 1, NULL, 1),
(98, 'PI', 'Proyecto Integrador', NULL, 'General', 'Básicas', 1, NULL, 1),
(99, 'IC', 'Introducción a la Construcción', NULL, 'General', 'Básicas', 1, NULL, 1),
(100, 'IDC', 'Introducción al Dibujo Constructivo', NULL, 'General', 'Básicas', 1, NULL, 1),
(101, 'MATE', 'Materiales', NULL, 'General', 'Básicas', 1, NULL, 1),
(102, 'MH', 'Maquinaria y Herramientas', NULL, 'General', 'Básicas', 1, NULL, 1),
(103, 'DC', 'Dibujo Constructivo', NULL, 'General', 'Básicas', 1, NULL, 1),
(104, 'PC-1', 'Procedimientos Constructivos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(105, 'PC-2', 'Procedimientos Constructivos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(106, 'DAC-1', 'Dibujo Asistido por Computadora I', NULL, 'General', 'Básicas', 1, NULL, 1),
(107, 'IT', 'Introducción a la Topografía', NULL, 'General', 'Básicas', 1, NULL, 1),
(108, 'HIDRB', 'Hidrología', NULL, 'General', 'Básicas', 1, NULL, 1),
(109, 'TOPO-1', 'Topografía I', NULL, 'General', 'Básicas', 1, NULL, 1),
(110, 'DAC-2', 'Dibujo Asistido por Computadora II', NULL, 'General', 'Básicas', 1, NULL, 1),
(111, 'MF', 'Mecánica de Fluidos', NULL, 'General', 'Básicas', 1, NULL, 1),
(112, 'LS', 'Laboratorio de Suelos', NULL, 'General', 'Básicas', 1, NULL, 1),
(113, 'TOPO-2', 'Topografía II', NULL, 'General', 'Básicas', 1, NULL, 1),
(114, 'MS', 'Mecánica de Suelos', NULL, 'General', 'Básicas', 1, NULL, 1),
(115, 'MMA', 'Mecánica de Materiales Aplicada', NULL, 'General', 'Básicas', 1, NULL, 1),
(116, 'AO', 'Administración de Obra', NULL, 'General', 'Básicas', 1, NULL, 1),
(117, 'TOPO-3', 'Topografía III', NULL, 'General', 'Básicas', 1, NULL, 1),
(118, 'AE', 'Análisis Estructural', NULL, 'General', 'Básicas', 1, NULL, 1),
(119, 'LP', 'Laboratorio de Pavimentos', NULL, 'General', 'Básicas', 1, NULL, 1),
(120, 'SIC', 'Sistemas Innovadores para la Construcción', NULL, 'General', 'Básicas', 1, NULL, 1),
(121, 'TC-1', 'Tecnología del Concreto I', NULL, 'General', 'Básicas', 1, NULL, 1),
(122, 'EA', 'Estructuras de Acero', NULL, 'General', 'Básicas', 1, NULL, 1),
(123, 'SE', 'Software Estructural', NULL, 'General', 'Básicas', 1, NULL, 1),
(124, 'FE', 'Fundamentos de la Edificación', NULL, 'General', 'Básicas', 1, NULL, 1),
(125, 'CCVO', 'Control de Calidad y Volúmenes de Obra', NULL, 'General', 'Básicas', 1, NULL, 1),
(126, 'PIC-1', 'Proyecto Integrador de Construcción I', NULL, 'General', 'Básicas', 1, NULL, 1),
(127, 'SEC', 'Software Especializado para la Construcción', NULL, 'General', 'Básicas', 1, NULL, 1),
(128, 'TC-2', 'Tecnología del Concreto II', NULL, 'General', 'Básicas', 1, NULL, 1),
(129, 'EC', 'Estructuras de Concreto', NULL, 'General', 'Básicas', 1, NULL, 1),
(130, 'CM', 'Cimentaciones y Mampostería', NULL, 'General', 'Básicas', 1, NULL, 1),
(131, 'IHS', 'Instalaciones Hidráulicas y Sanitarias', NULL, 'General', 'Básicas', 1, NULL, 1),
(132, 'RA', 'Redes de Alcantarillado', NULL, 'General', 'Básicas', 1, NULL, 1),
(133, 'AO-2', 'Administración de Obra II', NULL, 'General', 'Básicas', 1, NULL, 1),
(134, 'PIC-2', 'Proyecto Integrador de Construcción II', NULL, 'General', 'Básicas', 1, NULL, 1),
(135, 'CEB', 'Componentes Eléctricos', NULL, 'General', 'Básicas', 1, NULL, 1),
(136, 'TE', 'Taller Electrónico', NULL, 'General', 'Básicas', 1, NULL, 1),
(137, 'PFH-1', 'Pensamiento Filosófico y Humanidades I', NULL, 'General', 'Básicas', 1, NULL, 1),
(138, 'FE-1', 'Fundamentos de Electrónica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(139, 'CCD', 'Circuitos de Corriente Directa', NULL, 'General', 'Básicas', 1, NULL, 1),
(140, 'MEL', 'Manejo de Equipo de Laboratorio', NULL, 'General', 'Básicas', 1, NULL, 1),
(141, 'FE-2', 'Fundamentos de Electrónica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(142, 'CCA', 'Circuitos de Corriente Alterna', NULL, 'General', 'Básicas', 1, NULL, 1),
(143, 'DCI', 'Diseño de Circuitos Impresos', NULL, 'General', 'Básicas', 1, NULL, 1),
(144, 'CA', 'Circuitos Amplificadores', NULL, 'General', 'Básicas', 1, NULL, 1),
(145, 'ICB', 'Introducción a las Comunicaciones', NULL, 'General', 'Básicas', 1, NULL, 1),
(146, 'RDP', 'Redes de Dos Puertos', NULL, 'General', 'Básicas', 1, NULL, 1),
(147, 'CL', 'Circuitos Lógicos', NULL, 'General', 'Básicas', 1, NULL, 1),
(148, 'CAO', 'Circuitos con Amplificador Operacional', NULL, 'General', 'Básicas', 1, NULL, 1),
(149, 'CR', 'Circuitos Retroalimentados', NULL, 'General', 'Básicas', 1, NULL, 1),
(150, 'CAB', 'Comunicaciones Analógicas', NULL, 'General', 'Básicas', 1, NULL, 1),
(151, 'SD', 'Sistemas Digitales', NULL, 'General', 'Básicas', 1, NULL, 1),
(152, 'CD', 'Comunicaciones Digitales', NULL, 'General', 'Básicas', 1, NULL, 1),
(153, 'EAB', 'Electrónica Aplicada', NULL, 'General', 'Básicas', 1, NULL, 1),
(154, 'FPE', 'Fundamentos de Proyecto Electrónico', NULL, 'General', 'Básicas', 1, NULL, 1),
(155, 'RP', 'Redes y Protocolos', NULL, 'General', 'Básicas', 1, NULL, 1),
(156, 'EIC', 'Electrónica Industrial', NULL, 'General', 'Básicas', 1, NULL, 1),
(157, 'MC', 'Microprocesadores y Controladores', NULL, 'General', 'Básicas', 1, NULL, 1),
(158, 'AR', 'Análisis de Radiofrecuencia', NULL, 'General', 'Básicas', 1, NULL, 1),
(159, 'PIE-1', 'Proyecto Integrador de Electrónica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(160, 'SEB', 'Sistemas Embebidos', NULL, 'General', 'Básicas', 1, NULL, 1),
(161, 'CAC', 'Comunicaciones Aplicadas', NULL, 'General', 'Básicas', 1, NULL, 1),
(162, 'ADS', 'Análisis Digital de Señales', NULL, 'General', 'Básicas', 1, NULL, 1),
(163, 'MEB', 'Mantenimiento Electrónico', NULL, 'General', 'Básicas', 1, NULL, 1),
(164, 'EGPI', 'Estrategias para la Gestión de Procesos Industriales', NULL, 'General', 'Básicas', 1, NULL, 1),
(165, 'PIE-2', 'Proyecto Integrador de Electrónica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(166, 'ITB', 'Introducción al Trabajo de Banco', NULL, 'General', 'Básicas', 1, NULL, 1),
(167, 'MD-1', 'Metrología Dimensional I', NULL, 'General', 'Básicas', 1, NULL, 1),
(168, 'TORN-1', 'Torneado I', NULL, 'General', 'Básicas', 1, NULL, 1),
(169, 'MD-2', 'Metrología Dimensional II', NULL, 'General', 'Básicas', 1, NULL, 1),
(170, 'CM-1', 'Conocimiento de Materiales I', NULL, 'General', 'Básicas', 1, NULL, 1),
(171, 'TORN-2', 'Torneado II', NULL, 'General', 'Básicas', 1, NULL, 1),
(172, 'MD-3', 'Metrología Dimensional III', NULL, 'General', 'Básicas', 1, NULL, 1),
(173, 'DM', 'Dibujo Mecánico', NULL, 'General', 'Básicas', 1, NULL, 1),
(174, 'SAE', 'Soldadura por Arco Eléctrico', NULL, 'General', 'Básicas', 1, NULL, 1),
(175, 'FRES', 'Fresado', NULL, 'General', 'Básicas', 1, NULL, 1),
(176, 'RM-1', 'Resistencia de Materiales I', NULL, 'General', 'Básicas', 1, NULL, 1),
(177, 'EB', 'Electricidad Básica', NULL, 'General', 'Básicas', 1, NULL, 1),
(178, 'MD-4', 'Metrología Dimensional IV', NULL, 'General', 'Básicas', 1, NULL, 1),
(179, 'RM-2', 'Resistencia de Materiales II', NULL, 'General', 'Básicas', 1, NULL, 1),
(180, 'RAH', 'Rectificado y Afilado de Herramientas', NULL, 'General', 'Básicas', 1, NULL, 1),
(181, 'EM-2', 'Elementos Mecánicos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(182, 'MFB', 'Modelería y Fundición', NULL, 'General', 'Básicas', 1, NULL, 1),
(183, 'EII', 'Electricidad e Instalaciones Industriales', NULL, 'General', 'Básicas', 1, NULL, 1),
(184, 'SA', 'Soldadura Autógena', NULL, 'General', 'Básicas', 1, NULL, 1),
(185, 'DACB', 'Diseño Asistido por Computadora', NULL, 'General', 'Básicas', 1, NULL, 1),
(186, 'CNAC-1', 'Control Numérico Asistido por Computadora I', NULL, 'General', 'Básicas', 1, NULL, 1),
(187, 'MP', 'Manufactura de Plásticos', NULL, 'General', 'Básicas', 1, NULL, 1),
(188, 'CSE', 'Control de Sistemas Electromecánicos', NULL, 'General', 'Básicas', 1, NULL, 1),
(189, 'PDMI-1', 'Proyecto de Diseño y Mecánica Industrial I', NULL, 'General', 'Básicas', 1, NULL, 1),
(190, 'DMB', 'Diseño de Máquinas', NULL, 'General', 'Básicas', 1, NULL, 1),
(191, 'CNC-2', 'Control Numérico Computarizado II', NULL, 'General', 'Básicas', 1, NULL, 1),
(192, 'HN', 'Hidráulica y Neumática', NULL, 'General', 'Básicas', 1, NULL, 1),
(193, 'MM', 'Mantenimiento Mecánico', NULL, 'General', 'Básicas', 1, NULL, 1),
(194, 'SMT', 'Soldadura MIG y TIG', NULL, 'General', 'Básicas', 1, NULL, 1),
(195, 'DFH', 'Diseño y Fabricación de Herramientas', NULL, 'General', 'Básicas', 1, NULL, 1),
(196, 'DMC', 'Diseño de Moldes', NULL, 'General', 'Básicas', 1, NULL, 1),
(197, 'AM', 'Análisis Metalográfico', NULL, 'General', 'Básicas', 1, NULL, 1),
(198, 'FI', 'Fundamentos de Instrumentación', NULL, 'General', 'Básicas', 1, NULL, 1),
(199, 'MG', 'Metrología General', NULL, 'General', 'Básicas', 1, NULL, 1),
(200, 'CE-1', 'Circuitos Eléctricos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(201, 'II-1', 'Instrumentación Industrial I', NULL, 'General', 'Básicas', 1, NULL, 1),
(202, 'DTI', 'Dibujo Técnico Industrial', NULL, 'General', 'Básicas', 1, NULL, 1),
(203, 'CE-2', 'Circuitos Eléctricos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(204, 'II-2', 'Instrumentación Industrial II', NULL, 'General', 'Básicas', 1, NULL, 1),
(205, 'EBB', 'Electrónica Básica', NULL, 'General', 'Básicas', 1, NULL, 1),
(206, 'INGL-3', 'Inglés III', NULL, 'General', 'Básicas', 1, NULL, 1),
(207, 'STB', 'Sensores y Transductores', NULL, 'General', 'Básicas', 1, NULL, 1),
(208, 'MVF', 'Medición de Variables Físicas', NULL, 'General', 'Básicas', 1, NULL, 1),
(209, 'MVA', 'Medición de Variables Analíticas', NULL, 'General', 'Básicas', 1, NULL, 1),
(210, 'SCC', 'Sistemas de Control Clásico', NULL, 'General', 'Básicas', 1, NULL, 1),
(211, 'CLP', 'Controladores Lógicos Programables (PLC)', NULL, 'General', 'Básicas', 1, NULL, 1),
(212, 'NH', 'Neumática e Hidráulica', NULL, 'General', 'Básicas', 1, NULL, 1),
(213, 'MICR', 'Microcontroladores', NULL, 'General', 'Básicas', 1, NULL, 1),
(214, 'SCD', 'Sistemas de Control Distribuido (DCS)', NULL, 'General', 'Básicas', 1, NULL, 1),
(215, 'MSC', 'Mantenimiento a Sistemas de Control', NULL, 'General', 'Básicas', 1, NULL, 1),
(216, 'SOP', 'Sintonización y Optimización de Procesos', NULL, 'General', 'Básicas', 1, NULL, 1),
(217, 'SIP', 'Seguridad e Instrumentación en Plantas', NULL, 'General', 'Básicas', 1, NULL, 1),
(218, 'CAP', 'Control Avanzado de Procesos', NULL, 'General', 'Básicas', 1, NULL, 1),
(219, 'PPT', 'Prácticas Profesionales Tecnológicas', NULL, 'General', 'Básicas', 1, NULL, 1),
(220, 'IE', 'Introducción a la Electromecánica', NULL, 'General', 'Básicas', 1, NULL, 1),
(221, 'TAM', 'Taller de Ajuste Mecánico', NULL, 'General', 'Básicas', 1, NULL, 1),
(222, 'TMH', 'Taller de Máquinas Herramientas', NULL, 'General', 'Básicas', 1, NULL, 1),
(223, 'DTAC', 'Dibujo Técnico Asistido por Computadora', NULL, 'General', 'Básicas', 1, NULL, 1),
(224, 'TM', 'Tecnología de los Materiales', NULL, 'General', 'Básicas', 1, NULL, 1),
(225, 'TB', 'Termodinámica Básica', NULL, 'General', 'Básicas', 1, NULL, 1),
(226, 'IEI', 'Instalaciones Eléctricas Industriales', NULL, 'General', 'Básicas', 1, NULL, 1),
(227, 'RMB', 'Resistencia de Materiales', NULL, 'General', 'Básicas', 1, NULL, 1),
(228, 'MEER', 'Máquinas Eléctricas Estáticas y Rotatorias', NULL, 'General', 'Básicas', 1, NULL, 1),
(229, 'CME', 'Control de Motores Eléctricos', NULL, 'General', 'Básicas', 1, NULL, 1),
(230, 'SNH', 'Sistemas Neumáticos e Hidráulicos', NULL, 'General', 'Básicas', 1, NULL, 1),
(231, 'MEC', 'Mantenimiento Electromecánico', NULL, 'General', 'Básicas', 1, NULL, 1),
(232, 'SED', 'Subestaciones Eléctricas', NULL, 'General', 'Básicas', 1, NULL, 1),
(233, 'RAA', 'Refrigeración y Aire Acondicionado', NULL, 'General', 'Básicas', 1, NULL, 1),
(234, 'EE', 'Eficiencia Energética', NULL, 'General', 'Básicas', 1, NULL, 1),
(235, 'DFE', 'Diagnóstico de Fallas Electromecánicas', NULL, 'General', 'Básicas', 1, NULL, 1),
(236, 'GM', 'Gestión del Mantenimiento', NULL, 'General', 'Básicas', 1, NULL, 1),
(237, 'IMA', 'Introducción a la Mecánica Automotriz', NULL, 'General', 'Básicas', 1, NULL, 1),
(238, 'HET', 'Herramientas y Equipos de Taller', NULL, 'General', 'Básicas', 1, NULL, 1),
(239, 'MA', 'Metrología Automotriz', NULL, 'General', 'Básicas', 1, NULL, 1),
(240, 'MCI-1', 'Motores de Combustión Interna I', NULL, 'General', 'Básicas', 1, NULL, 1),
(241, 'EABB', 'Electricidad Automotriz Básica', NULL, 'General', 'Básicas', 1, NULL, 1),
(242, 'DA', 'Dibujo Automotriz', NULL, 'General', 'Básicas', 1, NULL, 1),
(243, 'MCI-2', 'Motores de Combustión Interna II', NULL, 'General', 'Básicas', 1, NULL, 1),
(244, 'STM', 'Sistemas de Tren Motriz (Embrague y Cajas de Cambio)', NULL, 'General', 'Básicas', 1, NULL, 1),
(245, 'EA-1', 'Electrónica Automotriz I', NULL, 'General', 'Básicas', 1, NULL, 1),
(246, 'SF', 'Sistemas de Frenos (Abs y Convencionales)', NULL, 'General', 'Básicas', 1, NULL, 1),
(247, 'DS', 'Dirección y Suspensión', NULL, 'General', 'Básicas', 1, NULL, 1),
(248, 'TA', 'Transmisiones Automáticas', NULL, 'General', 'Básicas', 1, NULL, 1),
(249, 'IEG', 'Inyección Electrónica a Gasolina', NULL, 'General', 'Básicas', 1, NULL, 1),
(250, 'EA-2', 'Electrónica Automotriz II', NULL, 'General', 'Básicas', 1, NULL, 1),
(251, 'SCA', 'Sistemas de Climatización Automotriz', NULL, 'General', 'Básicas', 1, NULL, 1),
(252, 'SID', 'Sistemas de Inyección Diesel', NULL, 'General', 'Básicas', 1, NULL, 1),
(253, 'RCA', 'Redes de Comunicación Automotriz (CAN Bus)', NULL, 'General', 'Básicas', 1, NULL, 1),
(254, 'AUTOB', 'Autotrónica', NULL, 'General', 'Básicas', 1, NULL, 1),
(255, 'DEAE', 'Diagnóstico Electrónico Automotriz por Escáner', NULL, 'General', 'Básicas', 1, NULL, 1),
(256, 'VHE-1', 'Vehículos Híbridos y Eléctricos I', NULL, 'General', 'Básicas', 1, NULL, 1),
(257, 'TAE', 'Taller de Afinación y Emisiones', NULL, 'General', 'Básicas', 1, NULL, 1),
(258, 'DVHE-2', 'Diagnóstico de Vehículos Híbridos y Eléctricos II', NULL, 'General', 'Básicas', 1, NULL, 1),
(259, 'MFV', 'Mantenimiento de Flotas Vehiculares', NULL, 'General', 'Básicas', 1, NULL, 1),
(260, 'ATA', 'Administración de Talleres Automotrices', NULL, 'General', 'Básicas', 1, NULL, 1),
(261, 'QGI', 'Química General e Inorgánica', NULL, 'General', 'Básicas', 1, NULL, 1),
(262, 'ILQ', 'Introducción al Laboratorio Químico', NULL, 'General', 'Básicas', 1, NULL, 1),
(263, 'QO-1', 'Química Orgánica I', NULL, 'General', 'Básicas', 1, NULL, 1),
(264, 'QAC', 'Química Analítica Cualitativa', NULL, 'General', 'Básicas', 1, NULL, 1),
(265, 'ESTE', 'Estequiometría', NULL, 'General', 'Básicas', 1, NULL, 1),
(266, 'QO-2', 'Química Orgánica II', NULL, 'General', 'Básicas', 1, NULL, 1),
(267, 'QACB', 'Química Analítica Cuantitativa', NULL, 'General', 'Básicas', 1, NULL, 1),
(268, 'FISI', 'Fisicoquímica', NULL, 'General', 'Básicas', 1, NULL, 1),
(269, 'BG', 'Bioquímica General', NULL, 'General', 'Básicas', 1, NULL, 1),
(270, 'AI-1', 'Análisis Instrumental I', NULL, 'General', 'Básicas', 1, NULL, 1),
(271, 'OUIF', 'Operaciones Unitarias en la Industria Farmacéutica', NULL, 'General', 'Básicas', 1, NULL, 1),
(272, 'MGB', 'Microbiología General', NULL, 'General', 'Básicas', 1, NULL, 1),
(273, 'AI-2', 'Análisis Instrumental II', NULL, 'General', 'Básicas', 1, NULL, 1),
(274, 'FG', 'Farmacología General', NULL, 'General', 'Básicas', 1, NULL, 1),
(275, 'MFC', 'Microbiología Farmacéutica', NULL, 'General', 'Básicas', 1, NULL, 1),
(276, 'QF', 'Química Farmacéutica', NULL, 'General', 'Básicas', 1, NULL, 1),
(277, 'TF-1', 'Tecnología Farmacéutica I (Formas Sólidas)', NULL, 'General', 'Básicas', 1, NULL, 1),
(278, 'TF-2', 'Tecnología Farmacéutica II (Formas Líquidas y Semisólidas)', NULL, 'General', 'Básicas', 1, NULL, 1),
(279, 'CCF', 'Control de Calidad Farmacéutico', NULL, 'General', 'Básicas', 1, NULL, 1),
(280, 'LNF', 'Legislación y Normatividad Farmacéutica (NOM/FEUM)', NULL, 'General', 'Básicas', 1, NULL, 1),
(281, 'VPF', 'Validación de Procesos Farmacéuticos', NULL, 'General', 'Básicas', 1, NULL, 1),
(282, 'AC', 'Aseguramiento de la Calidad', NULL, 'General', 'Básicas', 1, NULL, 1),
(283, 'BF', 'Biotecnología Farmacéutica', NULL, 'General', 'Básicas', 1, NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reportes`
--

CREATE TABLE `reportes` (
  `id_reporte` int(11) NOT NULL,
  `id_evaluacion` int(11) NOT NULL,
  `id_reportante` int(11) NOT NULL,
  `motivo` varchar(255) DEFAULT 'Contenido inapropiado',
  `estado` enum('Pendiente','Conservado','Eliminado') NOT NULL DEFAULT 'Pendiente',
  `id_revisor` int(11) DEFAULT NULL,
  `fecha_reporte` datetime NOT NULL DEFAULT current_timestamp(),
  `fecha_revision` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(180) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `correo` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('Alumno','Asesor','Admin') NOT NULL DEFAULT 'Alumno',
  `carrera` varchar(80) DEFAULT NULL,
  `semestre` tinyint(4) DEFAULT NULL,
  `foto_url` longtext DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `verificado` tinyint(1) NOT NULL DEFAULT 1,
  `token_verificacion` varchar(128) DEFAULT NULL,
  `token_recuperacion` varchar(128) DEFAULT NULL,
  `token_expira` datetime DEFAULT NULL,
  `intentos_fallidos` int(11) NOT NULL DEFAULT 0,
  `fecha_bloqueo` datetime DEFAULT NULL,
  `calificacion_promedio` decimal(3,2) DEFAULT NULL,
  `total_resenas` int(11) NOT NULL DEFAULT 0,
  `en_pausa` tinyint(1) NOT NULL DEFAULT 0,
  `fecha_registro` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id_usuario`, `nombre`, `codigo`, `correo`, `password_hash`, `rol`, `carrera`, `semestre`, `foto_url`, `activo`, `verificado`, `token_verificacion`, `token_recuperacion`, `token_expira`, `intentos_fallidos`, `fecha_bloqueo`, `calificacion_promedio`, `total_resenas`, `en_pausa`, `fecha_registro`) VALUES
(1, 'David Alexandre Flores Medina', '24100214', 'a24100214@ceti.mx', '$2b$12$Qq/IJZlPXRiGIlr9nmJu9O.wpChKg81.YKuHD203X822oLxwT5Bne', 'Alumno', 'Desarrollo de Software', NULL, NULL, 1, 1, '97e5d51f56e11c55bcf9ff5ce5ac893250123b6dba8895e0', NULL, NULL, 0, NULL, NULL, 0, 0, '2026-12-02 18:58:06'),
(2, 'Sofia Monserrat Pacheco Cervantes', '24100213', 'a24100213@ceti.mx', '$2b$12$SNJFVp6TxdOmcSY3aX/pae9NB.DGiS9n1ZCe537zRATxJo6uVNXZe', 'Asesor', 'Desarrollo de Software', NULL, NULL, 1, 1, '186cc6de17584988044154bf70e3deac54b4fe5dd05a7db4', NULL, NULL, 0, NULL, NULL, 0, 0, '2026-12-02 19:12:22'),
(3, 'Daniel Alejandro Rodriguez Aguirre', '24100203', 'a24100203@ceti.mx', '$2b$12$PnWjc4Q0Fz3FGi7UNo0HRe5uUzTobMFYpt0sCrrHVVtoD7bzODnwW', 'Admin', 'Desarrollo de Software', NULL, NULL, 1, 1, 'db2d69647ef5938862a840a613d605d762d9e5efe7fb585a', NULL, NULL, 0, NULL, NULL, 0, 0, '2026-12-02 19:24:11');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `asesor_materia`
--
ALTER TABLE `asesor_materia`
  ADD PRIMARY KEY (`id_usuario`,`id_materia`),
  ADD KEY `id_materia` (`id_materia`);

--
-- Indices de la tabla `bitacora_admin`
--
ALTER TABLE `bitacora_admin`
  ADD PRIMARY KEY (`id_log`),
  ADD KEY `id_admin` (`id_admin`);

--
-- Indices de la tabla `cita`
--
ALTER TABLE `cita`
  ADD PRIMARY KEY (`id_cita`),
  ADD KEY `id_alumno` (`id_alumno`),
  ADD KEY `id_asesor` (`id_asesor`),
  ADD KEY `id_materia` (`id_materia`),
  ADD KEY `idx_cita_fechas` (`fecha`,`hora_inicio`,`estado`);

--
-- Indices de la tabla `disponibilidad`
--
ALTER TABLE `disponibilidad`
  ADD PRIMARY KEY (`id_disponibilidad`),
  ADD KEY `idx_disp_asesor_dia` (`id_asesor`,`dia`);

--
-- Indices de la tabla `disponibilidad_alumno`
--
ALTER TABLE `disponibilidad_alumno`
  ADD PRIMARY KEY (`id_disponibilidad`),
  ADD KEY `idx_disp_alumno_dia` (`id_alumno`,`dia`);

--
-- Indices de la tabla `evaluacion`
--
ALTER TABLE `evaluacion`
  ADD PRIMARY KEY (`id_evaluacion`),
  ADD UNIQUE KEY `uk_eval_cita_evaluador` (`id_cita`,`id_evaluador`),
  ADD KEY `id_evaluador` (`id_evaluador`),
  ADD KEY `id_evaluado` (`id_evaluado`);

--
-- Indices de la tabla `historial_citas`
--
ALTER TABLE `historial_citas`
  ADD PRIMARY KEY (`id_historial`),
  ADD KEY `id_cita` (`id_cita`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `materia`
--
ALTER TABLE `materia`
  ADD PRIMARY KEY (`id_materia`),
  ADD UNIQUE KEY `clave` (`clave`);

--
-- Indices de la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD PRIMARY KEY (`id_reporte`),
  ADD KEY `id_evaluacion` (`id_evaluacion`),
  ADD KEY `id_reportante` (`id_reportante`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `codigo` (`codigo`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `bitacora_admin`
--
ALTER TABLE `bitacora_admin`
  MODIFY `id_log` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `cita`
--
ALTER TABLE `cita`
  MODIFY `id_cita` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `disponibilidad`
--
ALTER TABLE `disponibilidad`
  MODIFY `id_disponibilidad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `disponibilidad_alumno`
--
ALTER TABLE `disponibilidad_alumno`
  MODIFY `id_disponibilidad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `evaluacion`
--
ALTER TABLE `evaluacion`
  MODIFY `id_evaluacion` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `historial_citas`
--
ALTER TABLE `historial_citas`
  MODIFY `id_historial` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `materia`
--
ALTER TABLE `materia`
  MODIFY `id_materia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=284;

--
-- AUTO_INCREMENT de la tabla `reportes`
--
ALTER TABLE `reportes`
  MODIFY `id_reporte` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `asesor_materia`
--
ALTER TABLE `asesor_materia`
  ADD CONSTRAINT `asesor_materia_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `asesor_materia_ibfk_2` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`) ON DELETE CASCADE;

--
-- Filtros para la tabla `bitacora_admin`
--
ALTER TABLE `bitacora_admin`
  ADD CONSTRAINT `bitacora_admin_ibfk_1` FOREIGN KEY (`id_admin`) REFERENCES `usuario` (`id_usuario`);

--
-- Filtros para la tabla `cita`
--
ALTER TABLE `cita`
  ADD CONSTRAINT `cita_ibfk_1` FOREIGN KEY (`id_alumno`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `cita_ibfk_2` FOREIGN KEY (`id_asesor`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `cita_ibfk_3` FOREIGN KEY (`id_materia`) REFERENCES `materia` (`id_materia`);

--
-- Filtros para la tabla `disponibilidad`
--
ALTER TABLE `disponibilidad`
  ADD CONSTRAINT `disponibilidad_ibfk_1` FOREIGN KEY (`id_asesor`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `disponibilidad_alumno`
--
ALTER TABLE `disponibilidad_alumno`
  ADD CONSTRAINT `disponibilidad_alumno_ibfk_1` FOREIGN KEY (`id_alumno`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `evaluacion`
--
ALTER TABLE `evaluacion`
  ADD CONSTRAINT `evaluacion_ibfk_1` FOREIGN KEY (`id_cita`) REFERENCES `cita` (`id_cita`) ON DELETE CASCADE,
  ADD CONSTRAINT `evaluacion_ibfk_2` FOREIGN KEY (`id_evaluador`) REFERENCES `usuario` (`id_usuario`),
  ADD CONSTRAINT `evaluacion_ibfk_3` FOREIGN KEY (`id_evaluado`) REFERENCES `usuario` (`id_usuario`);

--
-- Filtros para la tabla `historial_citas`
--
ALTER TABLE `historial_citas`
  ADD CONSTRAINT `historial_citas_ibfk_1` FOREIGN KEY (`id_cita`) REFERENCES `cita` (`id_cita`) ON DELETE CASCADE,
  ADD CONSTRAINT `historial_citas_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);

--
-- Filtros para la tabla `reportes`
--
ALTER TABLE `reportes`
  ADD CONSTRAINT `reportes_ibfk_1` FOREIGN KEY (`id_evaluacion`) REFERENCES `evaluacion` (`id_evaluacion`) ON DELETE CASCADE,
  ADD CONSTRAINT `reportes_ibfk_2` FOREIGN KEY (`id_reportante`) REFERENCES `usuario` (`id_usuario`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
