// ============================================
// MODELO FACTURA
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Factura = sequelize.define('facturas', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    numero_factura: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    cliente_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'clientes',
            key: 'id'
        }
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    tipo_venta: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: {
            isIn: [['contado', 'credito']]
        }
    },
    subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    descuento: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    inicial_pagado: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    saldo_pendiente: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    limite_pago: {
        type: DataTypes.DATEONLY,
        comment: 'Fecha máxima para pagar'
    },
    estado: {
        type: DataTypes.STRING(20),
        defaultValue: 'pendiente',
        validate: {
            isIn: [['pendiente', 'pagado', 'vencido', 'anulado']]
        }
    },
    es_venta_compartida: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    notas: {
        type: DataTypes.TEXT
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        beforeCreate: async (factura) => {
            if (!factura.numero_factura) {
                // Generar número de factura automático
                const year = new Date().getFullYear();
                const count = await Factura.count({
                    where: sequelize.where(
                        sequelize.fn('EXTRACT', sequelize.literal('YEAR FROM created_at')),
                        year
                    )
                });
                factura.numero_factura = `FAC-${year}-${String(count + 1).padStart(6, '0')}`;
            }
            
            // Calcular saldo pendiente si no se especifica
            if (factura.saldo_pendiente === undefined) {
                factura.saldo_pendiente = factura.total - (factura.inicial_pagado || 0);
            }
        }
    }
});

module.exports = Factura;