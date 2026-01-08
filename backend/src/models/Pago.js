// ============================================
// MODELO PAGO
// ============================================

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pago = sequelize.define('pagos', {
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
        }
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    fecha_pago: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    metodo_pago: {
        type: DataTypes.STRING(50),
        comment: 'efectivo, transferencia, cheque, tarjeta'
    },
    referencia: {
        type: DataTypes.STRING(100),
        comment: 'Número de referencia o comprobante'
    },
    recibido_por: {
        type: DataTypes.INTEGER,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },
    notas: {
        type: DataTypes.TEXT
    }
}, {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
    hooks: {
        afterCreate: async (pago) => {
            // Actualizar saldo de la factura después de registrar pago
            const Factura = require('./Factura');
            const factura = await Factura.findByPk(pago.factura_id);
            
            if (factura) {
                // Calcular total pagado
                const totalPagado = await Pago.sum('monto', {
                    where: { factura_id: pago.factura_id }
                });
                
                // Actualizar saldo pendiente
                const nuevoSaldo = factura.total - totalPagado;
                await factura.update({
                    saldo_pendiente: nuevoSaldo,
                    estado: nuevoSaldo <= 0 ? 'pagado' : factura.estado
                });
            }
        }
    }
});

module.exports = Pago;