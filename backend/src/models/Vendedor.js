const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vendedor = sequelize.define('vendedores', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    usuario_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },
    codigo: {
        type: DataTypes.STRING(20),
        unique: true,
        allowNull: false
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    cedula: {
        type: DataTypes.STRING(20),
        unique: true
    },
    telefono: {
        type: DataTypes.STRING(20)
    },
    direccion: {
        type: DataTypes.TEXT
    },
    salario_base: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    fecha_ingreso: {
        type: DataTypes.DATEONLY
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
        beforeCreate: async (vendedor) => {
            if (!vendedor.codigo) {
                const count = await Vendedor.count();
                vendedor.codigo = `VEN-${String(count + 1).padStart(4, '0')}`;
            }
        }
    }
});

module.exports = Vendedor;