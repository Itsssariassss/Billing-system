const { Usuario } = require('../models');
const { Op } = require('sequelize');

const crearUsuario = async (req, res) => {
    try {
        const { codigo, nombre, email, password, rol, activo } = req.body;

        if (!nombre || !email || !password || !rol) {
            return res.status(400).json({ error: 'Nombre, email, password y rol son requeridos' });
        }

        const existe = await Usuario.findOne({ where: { email } });
        if (existe) {
            return res.status(400).json({ error: 'Este email ya está registrado' });
        }

        const nuevoUsuario = await Usuario.create({
            codigo,
            nombre,
            email,
            password,
            rol,
            activo: activo ?? true
        });

        res.status(201).json({
            mensaje: 'Usuario creado correctamente',
            usuario: nuevoUsuario
        });

    } catch (error) {
        console.error('Error en crearUsuario:', error);
        res.status(500).json({ error: 'Error al crear usuario' });
    }
};

const obtenerUsuarios = async (req, res) => {
    try {
        const { buscar, rol, activo, page = 1, limit = 50 } = req.query;

        const where = {};

        if (buscar) {
            where[Op.or] = [
                { nombre: { [Op.iLike]: `%${buscar}%` } },
                { email: { [Op.iLike]: `%${buscar}%` } },
                { codigo: { [Op.iLike]: `%${buscar}%` } }
            ];
        }

        if (rol) where.rol = rol;
        if (activo !== undefined) where.activo = activo === 'true';

        const offset = (page - 1) * limit;

        const { count, rows } = await Usuario.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['nombre', 'ASC']]
        });

        res.json({
            total: count,
            paginas: Math.ceil(count / limit),
            paginaActual: parseInt(page),
            usuarios: rows
        });

    } catch (error) {
        console.error('Error en obtenerUsuarios:', error);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
};

const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const usuario = await Usuario.findByPk(id);

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json({ usuario });

    } catch (error) {
        console.error('Error en obtenerUsuarioPorId:', error);
        res.status(500).json({ error: 'Error al obtener usuario' });
    }
};

const actualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, email, password, rol, activo } = req.body;

        const usuario = await Usuario.findByPk(id);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

        await usuario.update({
            nombre: nombre ?? usuario.nombre,
            email: email ?? usuario.email,
            password: password ?? usuario.password,
            rol: rol ?? usuario.rol,
            activo: activo ?? usuario.activo
        });

        res.json({
            mensaje: 'Usuario actualizado correctamente',
            usuario
        });

    } catch (error) {
        console.error('Error en actualizarUsuario:', error);
        res.status(500).json({ error: 'Error al actualizar usuario' });
    }
};

const eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        const usuario = await Usuario.findByPk(id);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

        await usuario.update({ activo: false });

        res.json({ mensaje: 'Usuario desactivado correctamente' });

    } catch (error) {
        console.error('Error en eliminarUsuario:', error);
        res.status(500).json({ error: 'Error al eliminar usuario' });
    }
};

module.exports = {
    crearUsuario,
    obtenerUsuarios,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario
};
