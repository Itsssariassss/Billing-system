// ============================================
// MODELO FACTURA VENDEDOR (ventas compartidas)
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FacturaVendedor = sequelize.define('facturas_vendedores', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    factura_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'facturas',
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    vendedor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'vendedores',
            key: 'id'
        }
    },
    porcentaje_comision: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment: 'Ejemplo: 50.00 para 50%'
    },
    monto_comision: {
        type: DataTypes.DECIMAL(10, 2)
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = FacturaVendedor;