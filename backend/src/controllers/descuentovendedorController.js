const DescuentoVendedor = require('../models/DescuentoVendedor');

module.exports = {
    // Crear descuento
    async crearDescuento(req, res) {
        try {
            const descuento = await DescuentoVendedor.create(req.body);
            res.status(201).json({ mensaje: 'Descuento registrado', descuento });
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al registrar el descuento' });
        }
    },

    // Obtener todos los descuentos
    async obtenerDescuentos(req, res) {
        try {
            const descuentos = await DescuentoVendedor.findAll();
            res.json(descuentos);
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al obtener descuentos' });
        }
    },

    // Obtener por ID
    async obtenerDescuentoPorId(req, res) {
        try {
            const descuento = await DescuentoVendedor.findByPk(req.params.id);
            if (!descuento) {
                return res.status(404).json({ mensaje: 'Descuento no encontrado' });
            }
            res.json(descuento);
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al obtener descuento' });
        }
    },

    // Obtener descuentos por vendedor
    async obtenerPorVendedor(req, res) {
        try {
            const { vendedor_id } = req.params;
            const descuentos = await DescuentoVendedor.findAll({ where: { vendedor_id } });
            res.json(descuentos);
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al obtener descuentos del vendedor' });
        }
    },

    // Obtener descuentos por mes
    async obtenerPorMes(req, res) {
        try {
            const { mes } = req.params; // formato 2024-01
            const descuentos = await DescuentoVendedor.findAll({ where: { mes_aplicar: mes } });
            res.json(descuentos);
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al obtener descuentos por mes' });
        }
    },

    // Actualizar descuento
    async actualizarDescuento(req, res) {
        try {
            const descuento = await DescuentoVendedor.findByPk(req.params.id);
            if (!descuento) {
                return res.status(404).json({ mensaje: 'Descuento no encontrado' });
            }

            await descuento.update(req.body);
            res.json({ mensaje: 'Descuento actualizado', descuento });
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al actualizar descuento' });
        }
    },

    // Eliminar descuento
    async eliminarDescuento(req, res) {
        try {
            const descuento = await DescuentoVendedor.findByPk(req.params.id);
            if (!descuento) {
                return res.status(404).json({ mensaje: 'Descuento no encontrado' });
            }

            await descuento.destroy();
            res.json({ mensaje: 'Descuento eliminado' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al eliminar descuento' });
        }
    }
};
    