// ============================================
// CONTROLADOR DE CLIENTES
// ============================================

const { Cliente, Factura, CuentaPorCobrar } = require('../models');
const { Op } = require('sequelize');

// CREAR CLIENTE
const crearCliente = async (req, res) => {
    try {
        const { codigo, nombre, cedula, telefono, direccion, email, limite_credito } = req.body;

        // Validar nombre requerido
        if (!nombre) {
            return res.status(400).json({
                error: 'El nombre es requerido'
            });
        }

        // Crear cliente
        const nuevoCliente = await Cliente.create({
            codigo,
            nombre,
            cedula,
            telefono,
            direccion,
            email,
            limite_credito: limite_credito || 0
        });

        res.status(201).json({
            mensaje: 'Cliente creado exitosamente',
            cliente: nuevoCliente
        });

    } catch (error) {
        console.error('Error en crearCliente:', error);
        res.status(500).json({
            error: 'Error al crear cliente',
            detalle: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// OBTENER TODOS LOS CLIENTES
const obtenerClientes = async (req, res) => {
    try {
        const { buscar, activo, page = 1, limit = 50 } = req.query;

        // Construir filtros
        const where = {};
        
        if (buscar) {
            where[Op.or] = [
                { nombre: { [Op.iLike]: `%${buscar}%` } },
                { cedula: { [Op.iLike]: `%${buscar}%` } },
                { telefono: { [Op.iLike]: `%${buscar}%` } },
                { codigo: { [Op.iLike]: `%${buscar}%` } }
            ];
        }

        if (activo !== undefined) {
            where.activo = activo === 'true';
        }

        // Paginación
        const offset = (page - 1) * limit;

        const { count, rows } = await Cliente.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['nombre', 'ASC']]
        });

        res.json({
            total: count,
            paginas: Math.ceil(count / limit),
            paginaActual: parseInt(page),
            clientes: rows
        });

    } catch (error) {
        console.error('Error en obtenerClientes:', error);
        res.status(500).json({
            error: 'Error al obtener clientes'
        });
    }
};

// OBTENER CLIENTE POR ID
const obtenerClientePorId = async (req, res) => {
    try {
        const { id } = req.params;

        const cliente = await Cliente.findByPk(id, {
            include: [
                {
                    model: Factura,
                    as: 'facturas',
                    limit: 10,
                    order: [['fecha', 'DESC']]
                },
                {
                    model: CuentaPorCobrar,
                    as: 'cuentas_por_cobrar',
                    where: { estado: 'pendiente' },
                    required: false
                }
            ]
        });

        if (!cliente) {
            return res.status(404).json({
                error: 'Cliente no encontrado'
            });
        }

        res.json({
            cliente
        });

    } catch (error) {
        console.error('Error en obtenerClientePorId:', error);
        res.status(500).json({
            error: 'Error al obtener cliente'
        });
    }
};

// ACTUALIZAR CLIENTE
const actualizarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, cedula, telefono, direccion, email, limite_credito, activo } = req.body;

        const cliente = await Cliente.findByPk(id);

        if (!cliente) {
            return res.status(404).json({
                error: 'Cliente no encontrado'
            });
        }

        // Actualizar
        await cliente.update({
            nombre: nombre || cliente.nombre,
            cedula: cedula !== undefined ? cedula : cliente.cedula,
            telefono: telefono !== undefined ? telefono : cliente.telefono,
            direccion: direccion !== undefined ? direccion : cliente.direccion,
            email: email !== undefined ? email : cliente.email,
            limite_credito: limite_credito !== undefined ? limite_credito : cliente.limite_credito,
            activo: activo !== undefined ? activo : cliente.activo
        });

        res.json({
            mensaje: 'Cliente actualizado exitosamente',
            cliente
        });

    } catch (error) {
        console.error('Error en actualizarCliente:', error);
        res.status(500).json({
            error: 'Error al actualizar cliente'
        });
    }
};

// ELIMINAR (DESACTIVAR) CLIENTE
const eliminarCliente = async (req, res) => {
    try {
        const { id } = req.params;

        const cliente = await Cliente.findByPk(id);

        if (!cliente) {
            return res.status(404).json({
                error: 'Cliente no encontrado'
            });
        }

        // Desactivar en lugar de eliminar
        await cliente.update({ activo: false });

        res.json({
            mensaje: 'Cliente desactivado exitosamente'
        });

    } catch (error) {
        console.error('Error en eliminarCliente:', error);
        res.status(500).json({
            error: 'Error al eliminar cliente'
        });
    }
};

// OBTENER HISTORIAL DE PAGOS DE UN CLIENTE
const obtenerHistorialPagos = async (req, res) => {
    try {
        const { id } = req.params;

        const cliente = await Cliente.findByPk(id, {
            include: [{
                model: Factura,
                as: 'facturas',
                include: ['pagos'],
                order: [['fecha', 'DESC']]
            }]
        });

        if (!cliente) {
            return res.status(404).json({
                error: 'Cliente no encontrado'
            });
        }

        res.json({
            cliente: {
                id: cliente.id,
                nombre: cliente.nombre,
                codigo: cliente.codigo
            },
            facturas: cliente.facturas
        });

    } catch (error) {
        console.error('Error en obtenerHistorialPagos:', error);
        res.status(500).json({
            error: 'Error al obtener historial'
        });
    }
};

module.exports = {
    crearCliente,
    obtenerClientes,
    obtenerClientePorId,
    actualizarCliente,
    eliminarCliente,
    obtenerHistorialPagos
};