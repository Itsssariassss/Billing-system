// ============================================
// SERVIDOR PRINCIPAL - DECORARTE
// ============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./src/config/database');
const models = require('./src/models');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARES
// ============================================
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// RUTAS DE LA API
// ============================================
const apiRoutes = require('./src/routes');
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: '🎨 API Decorarte funcionando correctamente',
        version: '1.0.0',
        fecha: new Date().toISOString(),
        documentacion: '/api/health'
    });
});

// ============================================
// MANEJO DE ERRORES 404
// ============================================
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Ruta no encontrada',
        ruta: req.originalUrl 
    });
});

// ============================================
// MANEJO DE ERRORES GENERALES
// ============================================
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        error: 'Error interno del servidor',
        mensaje: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
    });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
const startServer = async () => {
    // Probar conexión a base de datos
    await testConnection();
    
    // Sincronizar modelos (solo en desarrollo)
    if (process.env.NODE_ENV === 'development') {
        console.log('📋 Verificando modelos...');
        await models.sequelize.sync({ alter: false });
        console.log('✅ Modelos sincronizados');
    }
    
    app.listen(PORT, () => {
        console.log(`
    ╔════════════════════════════════════════╗
    ║                                        ║
    ║      🎨 DECORARTE API INICIADA 🎨      ║
    ║                                        ║
    ║  Servidor corriendo en:                ║
    ║  http://localhost:${PORT}                 ║
    ║                                        ║
    ║  Ambiente: ${process.env.NODE_ENV}              ║
    ║  Base de Datos: ${process.env.DB_NAME}      ║
    ║                                        ║
    ╚════════════════════════════════════════╝
        `);
    });
};

startServer();

module.exports = app;