// ============================================
// MODELO RECIBO
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Recibo = sequelize.define('recibos', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    numero_recibo: {
        type: DataTypes.STRING(50),
        unique: true,
        allowNull: false
    },
    pago_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'pagos',
            key: 'id'
        }
    },
    factura_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'facturas',
            key: 'id'
        }
    },
    cliente_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'clientes',
            key: 'id'
        }
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
    hooks: {
        beforeCreate: async (recibo) => {
            if (!recibo.numero_recibo) {
                const year = new Date().getFullYear();
                const count = await Recibo.count({
                    where: sequelize.where(
                        sequelize.fn('EXTRACT', sequelize.literal('YEAR FROM created_at')),
                        year
                    )
                });
                recibo.numero_recibo = `REC-${year}-${String(count + 1).padStart(6, '0')}`;
            }
        }
    }
});

module.exports = Recibo;