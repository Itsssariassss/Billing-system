const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Cliente = sequelize.define('clientes', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    codigo: {
        type: DataTypes.STRING(20),
        unique: true
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    cedula: {
        type: DataTypes.STRING(20)
    },
    telefono: {
        type: DataTypes.STRING(20)
    },
    direccion: {
        type: DataTypes.TEXT
    },
    email: {
        type: DataTypes.STRING(100),
        validate: {
            isEmail: true
        }
    },
    limite_credito: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        // Generar código automático si no existe
        beforeCreate: async (cliente) => {
            if (!cliente.codigo) {
                const count = await Cliente.count();
                cliente.codigo = `CLI-${String(count + 1).padStart(4, '0')}`;
            }
        }
    }
});

module.exports = Cliente;