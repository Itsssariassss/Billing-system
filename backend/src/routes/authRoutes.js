// ============================================
// RUTAS DE AUTENTICACIÓN
// ============================================

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');

// Rutas públicas
router.post('/login', authController.login);

// Rutas protegidas
router.get('/perfil', verificarToken, authController.obtenerPerfil);
router.put('/cambiar-password', verificarToken, authController.cambiarPassword);

// Solo admin puede registrar usuarios
router.post('/registro', verificarToken, verificarRol('admin'), authController.registro);

module.exports = router;