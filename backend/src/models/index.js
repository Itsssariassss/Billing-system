// ============================================
// INDEX DE MODELOS - Define relaciones
// ============================================

const { sequelize } = require('../config/database');

// Importar todos los modelos
const Usuario = require('./Usuario');
const Cliente = require('./Cliente');
const Vendedor = require('./Vendedor');
const Producto = require('./Producto');
const Factura = require('./Factura');
const DetalleFactura = require('./DetalleFactura');
const FacturaVendedor = require('./FacturaVendedor');
const Pago = require('./Pago');
const Recibo = require('./Recibo');
const CuentaPorCobrar = require('./CuentaPorCobrar');
const DescuentoVendedor = require('./DescuentoVendedor');
const Proveedor = require('./Proveedor');

// ============================================
// DEFINIR RELACIONES
// ============================================

// Usuario - Vendedor (1:1)
Usuario.hasOne(Vendedor, { foreignKey: 'usuario_id', as: 'vendedor' });
Vendedor.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Cliente - Facturas (1:N)
Cliente.hasMany(Factura, { foreignKey: 'cliente_id', as: 'facturas' });
Factura.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

// Factura - DetalleFactura (1:N)
Factura.hasMany(DetalleFactura, { foreignKey: 'factura_id', as: 'detalles' });
DetalleFactura.belongsTo(Factura, { foreignKey: 'factura_id', as: 'factura' });

// Producto - DetalleFactura (1:N)
Producto.hasMany(DetalleFactura, { foreignKey: 'producto_id', as: 'detalles' });
DetalleFactura.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

// Factura - Vendedor (N:M) para ventas compartidas
Factura.belongsToMany(Vendedor, { 
    through: FacturaVendedor, 
    foreignKey: 'factura_id',
    otherKey: 'vendedor_id',
    as: 'vendedores' 
});
Vendedor.belongsToMany(Factura, { 
    through: FacturaVendedor, 
    foreignKey: 'vendedor_id',
    otherKey: 'factura_id',
    as: 'facturas' 
});

// Factura - Pagos (1:N)
Factura.hasMany(Pago, { foreignKey: 'factura_id', as: 'pagos' });
Pago.belongsTo(Factura, { foreignKey: 'factura_id', as: 'factura' });

// Usuario - Pagos (quien recibió el pago)
Usuario.hasMany(Pago, { foreignKey: 'recibido_por', as: 'pagos_recibidos' });
Pago.belongsTo(Usuario, { foreignKey: 'recibido_por', as: 'recibidor' });

// Pago - Recibo (1:1)
Pago.hasOne(Recibo, { foreignKey: 'pago_id', as: 'recibo' });
Recibo.belongsTo(Pago, { foreignKey: 'pago_id', as: 'pago' });

// Factura - Recibo (1:N)
Factura.hasMany(Recibo, { foreignKey: 'factura_id', as: 'recibos' });
Recibo.belongsTo(Factura, { foreignKey: 'factura_id', as: 'factura' });

// Cliente - Recibo (1:N)
Cliente.hasMany(Recibo, { foreignKey: 'cliente_id', as: 'recibos' });
Recibo.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

// Factura - CuentaPorCobrar (1:1)
Factura.hasOne(CuentaPorCobrar, { foreignKey: 'factura_id', as: 'cuenta_por_cobrar' });
CuentaPorCobrar.belongsTo(Factura, { foreignKey: 'factura_id', as: 'factura' });

// Cliente - CuentaPorCobrar (1:N)
Cliente.hasMany(CuentaPorCobrar, { foreignKey: 'cliente_id', as: 'cuentas_por_cobrar' });
CuentaPorCobrar.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });

// Usuario (Cobrador) - CuentaPorCobrar (1:N)
Usuario.hasMany(CuentaPorCobrar, { foreignKey: 'cobrador_id', as: 'cuentas_asignadas' });
CuentaPorCobrar.belongsTo(Usuario, { foreignKey: 'cobrador_id', as: 'cobrador' });

// Vendedor - DescuentoVendedor (1:N)
Vendedor.hasMany(DescuentoVendedor, { foreignKey: 'vendedor_id', as: 'descuentos' });
DescuentoVendedor.belongsTo(Vendedor, { foreignKey: 'vendedor_id', as: 'vendedor' });

// ============================================
// EXPORTAR TODOS LOS MODELOS
// ============================================

module.exports = {
    sequelize,
    Usuario,
    Cliente,
    Vendedor,
    Producto,
    Factura,
    DetalleFactura,
    FacturaVendedor,
    Pago,
    Recibo,
    CuentaPorCobrar,
    DescuentoVendedor,
    Proveedor
};