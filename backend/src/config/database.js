// ============================================
// CONFIGURACIÓN DE BASE DE DATOS - PostgreSQL
// ============================================

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Crear conexión a PostgreSQL
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        define: {
            timestamps: true,
            underscored: true,
            freezeTableName: true
        }
    }
);

// Función para probar la conexión
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a PostgreSQL establecida correctamente');
        return true;
    } catch (error) {
        console.error('❌ Error al conectar con PostgreSQL:', error.message);
        return false;
    }
};

// Función para sincronizar modelos (NO usar en producción)
const syncDatabase = async (force = false) => {
    try {
        await sequelize.sync({ force });
        console.log('✅ Base de datos sincronizada');
    } catch (error) {
        console.error('❌ Error al sincronizar:', error.message);
    }
};

module.exports = {
    sequelize,
    testConnection,
    syncDatabase
};