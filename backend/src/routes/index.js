

const express = require('express');
const router = express.Router();

// Importar rutas
const authRoutes = require('./authRoutes');
const clienteRoutes = require('./clienteRoutes');
// Aquí iremos agregando más rutas después

// Configurar rutas
router.use('/auth', authRoutes);
router.use('/clientes', clienteRoutes);

// Ruta de prueba
router.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        mensaje: 'API funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;