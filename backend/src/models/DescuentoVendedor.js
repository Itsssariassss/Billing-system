const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DescuentoVendedor = sequelize.define('descuentos_vendedores', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    vendedor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'vendedores',
            key: 'id'
        }
    },
    tipo: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'producto_tomado, anticipo, prestamo, otro'
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    mes_aplicar: {
        type: DataTypes.STRING(7),
        comment: 'Formato: 2024-01 (mes donde se descontará del salario)'
    },
    aplicado: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = DescuentoVendedor;