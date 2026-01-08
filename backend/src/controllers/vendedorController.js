const { Vendedor, Usuario } = require('../models');
const { Op } = require('sequelize');

const crearVendedor = async (req, res) => {
    try {
        const { usuario_id, codigo, nombre, cedula, telefono, direccion, salario_base, fecha_ingreso, activo } = req.body;

        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

        const nuevoVendedor = await Vendedor.create({
            usuario_id,
            codigo,
            nombre,
            cedula,
            telefono,
            direccion,
            salario_base,
            fecha_ingreso,
            activo: activo ?? true
        });

        res.status(201).json({
            mensaje: 'Vendedor creado exitosamente',
            vendedor: nuevoVendedor
        });

    } catch (error) {
        console.error('Error crearVendedor:', error);
        res.status(500).json({ error: 'Error al crear vendedor' });
    }
};


const obtenerVendedores = async (req, res) => {
    try {
        const { buscar, activo, page = 1, limit = 50 } = req.query;

        const where = {};

        if (buscar) {
            where[Op.or] = [
                { nombre: { [Op.iLike]: `%${buscar}%` } },
                { cedula: { [Op.iLike]: `%${buscar}%` } },
                { codigo: { [Op.iLike]: `%${buscar}%` } }
            ];
        }

        if (activo !== undefined) where.activo = activo === 'true';

        const offset = (page - 1) * limit;

        const { count, rows } = await Vendedor.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['nombre', 'ASC']]
        });

        res.json({
            total: count,
            paginas: Math.ceil(count / limit),
            paginaActual: parseInt(page),
            vendedores: rows
        });

    } catch (error) {
        console.error('Error obtenerVendedores:', error);
        res.status(500).json({ error: 'Error al obtener vendedores' });
    }
};


const obtenerVendedorPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const vendedor = await Vendedor.findByPk(id, {
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email', 'rol'] }
            ]
        });

        if (!vendedor) return res.status(404).json({ error: 'Vendedor no encontrado' });

        res.json({ vendedor });

    } catch (error) {
        console.error('Error obtenerVendedorPorId:', error);
        res.status(500).json({ error: 'Error al obtener vendedor' });
    }
};

const actualizarVendedor = async (req, res) => {
    try {
        const { id } = req.params;

        const vendedor = await Vendedor.findByPk(id);
        if (!vendedor) return res.status(404).json({ error: 'Vendedor no encontrado' });

        await vendedor.update(req.body);

        res.json({
            mensaje: 'Vendedor actualizado correctamente',
            vendedor
        });

    } catch (error) {
        console.error('Error actualizarVendedor:', error);
        res.status(500).json({ error: 'Error al actualizar vendedor' });
    }
};

const eliminarVendedor = async (req, res) => {
    try {
        const { id } = req.params;

        const vendedor = await Vendedor.findByPk(id);
        if (!vendedor) return res.status(404).json({ error: 'Vendedor no encontrado' });

        await vendedor.update({ activo: false });

        res.json({ mensaje: 'Vendedor desactivado correctamente' });

    } catch (error) {
        console.error('Error eliminarVendedor:', error);
        res.status(500).json({ error: 'Error al eliminar vendedor' });
    }
};

module.exports = {
    crearVendedor,
    obtenerVendedores,
    obtenerVendedorPorId,
    actualizarVendedor,
    eliminarVendedor
};
