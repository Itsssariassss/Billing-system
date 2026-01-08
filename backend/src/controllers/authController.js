const jwt = require('jsonwebtoken');
const { Usuario, Vendedor } = require('../models');

// Generar JWT
const generarToken = (usuario) => {
    return jwt.sign(
        { 
            id: usuario.id,
            email: usuario.email,
            rol: usuario.rol
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar datos
        if (!email || !password) {
            return res.status(400).json({
                error: 'Email y contraseña son requeridos'
            });
        }

        // Buscar usuario
        const usuario = await Usuario.findOne({ 
            where: { email, activo: true },
            include: [{
                model: Vendedor,
                as: 'vendedor',
                attributes: ['id', 'codigo', 'nombre']
            }]
        });

        if (!usuario) {
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Verificar contraseña
        const passwordValido = await usuario.compararPassword(password);

        if (!passwordValido) {
            return res.status(401).json({
                error: 'Credenciales inválidas'
            });
        }

        // Generar token
        const token = generarToken(usuario);

        // Respuesta
        res.json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                id: usuario.id,
                codigo: usuario.codigo,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                vendedor: usuario.vendedor
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            error: 'Error al iniciar sesión',
            detalle: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// REGISTRO (solo admin puede registrar usuarios)
const registro = async (req, res) => {
    try {
        const { codigo, nombre, email, password, rol } = req.body;

        // Validar datos requeridos
        if (!nombre || !email || !password || !rol) {
            return res.status(400).json({
                error: 'Todos los campos son requeridos'
            });
        }

        // Verificar si el email ya existe
        const emailExiste = await Usuario.findOne({ where: { email } });
        if (emailExiste) {
            return res.status(400).json({
                error: 'El email ya está registrado'
            });
        }

        // Generar código si no se proporciona
        let codigoFinal = codigo;
        if (!codigoFinal) {
            const count = await Usuario.count();
            codigoFinal = `USR-${String(count + 1).padStart(4, '0')}`;
        }

        // Crear usuario
        const nuevoUsuario = await Usuario.create({
            codigo: codigoFinal,
            nombre,
            email,
            password, // Se encripta automáticamente en el modelo
            rol,
            activo: true
        });

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: {
                id: nuevoUsuario.id,
                codigo: nuevoUsuario.codigo,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            error: 'Error al registrar usuario',
            detalle: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// OBTENER PERFIL DEL USUARIO ACTUAL
const obtenerPerfil = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.usuario.id, {
            include: [{
                model: Vendedor,
                as: 'vendedor'
            }],
            attributes: { exclude: ['password'] }
        });

        res.json({
            usuario
        });

    } catch (error) {
        console.error('Error en obtenerPerfil:', error);
        res.status(500).json({
            error: 'Error al obtener perfil'
        });
    }
};

// CAMBIAR CONTRASEÑA
const cambiarPassword = async (req, res) => {
    try {
        const { passwordActual, passwordNuevo } = req.body;

        if (!passwordActual || !passwordNuevo) {
            return res.status(400).json({
                error: 'Contraseña actual y nueva son requeridas'
            });
        }

        // Buscar usuario con password
        const usuario = await Usuario.findByPk(req.usuario.id);

        // Verificar contraseña actual
        const passwordValido = await usuario.compararPassword(passwordActual);
        if (!passwordValido) {
            return res.status(401).json({
                error: 'Contraseña actual incorrecta'
            });
        }

        // Actualizar contraseña
        usuario.password = passwordNuevo;
        await usuario.save();

        res.json({
            mensaje: 'Contraseña actualizada exitosamente'
        });

    } catch (error) {
        console.error('Error en cambiarPassword:', error);
        res.status(500).json({
            error: 'Error al cambiar contraseña'
        });
    }
};

module.exports = {
    login,
    registro,
    obtenerPerfil,
    cambiarPassword
};

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await prisma.user.findUnique({ where: { email } });

    if (exists) return res.status(400).json({ error: "Email already in use" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashed }
    });

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) return res.status(400).json({ error: "Invalid email" });

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) return res.status(400).json({ error: "Incorrect password" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
