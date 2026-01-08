// ============================================
// MODELO DETALLE FACTURA (productos de cada factura)
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DetalleFactura = sequelize.define('detalle_facturas', {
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
    producto_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'productos',
            key: 'id'
        }
    },
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    precio_unitario: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
    hooks: {
        beforeCreate: async (detalle) => {
            // Calcular subtotal automáticamente
            if (detalle.subtotal === undefined) {
                detalle.subtotal = detalle.cantidad * detalle.precio_unitario;
            }
        }
    }
});

module.exports = DetalleFactura;