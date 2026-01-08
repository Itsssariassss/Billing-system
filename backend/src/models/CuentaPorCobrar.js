const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CuentaPorCobrar = sequelize.define('cuentas_por_cobrar', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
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
    cobrador_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'usuarios',
            key: 'id'
        },
        comment: 'Usuario asignado como cobrador'
    },
    monto_original: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    monto_pendiente: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    fecha_vencimiento: {
        type: DataTypes.DATEONLY
    },
    dias_atraso: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    estado: {
        type: DataTypes.STRING(20),
        defaultValue: 'pendiente',
        validate: {
            isIn: [['pendiente', 'cobrado', 'vencido']]
        }
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = CuentaPorCobrar;