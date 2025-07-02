const { request, response } = require("express");
const Compra = require("../models/Compra");

//registrar compra
const regisrarCompra = async (req = request, res = response) => {
    try {
        const compra = new Compra(req.body);
        await compra.save();
        return res.status(201).json({
            code: "purchaseSuccess"
        });
    } catch (error) {
        return res.status(400).send({
            error: true,
            code: "invalidData",      
            message: "Datos inválidos", 
            details: error.message    
        });
    }
};

//obtener todas las compras
const getCompra = async (req = request, res = response) => {
    try {
        const compras = await Compra.find()
            .populate("vueloId")
            .select("usuarioId vueloId fechaCompra");
        return res.status(200).json(compras);
    } catch (error) {
        return res.status(500).json({ error: true, message: "Internal Error" });
    }
};

//obtener compras por usuario
const getComprasByUsuario = async (req = request, res = response) => {
    const { usuarioId } = req.params;
    try {
        const compras = await Compra.find({ usuarioId })
            .populate('vueloId') 
            .select('vueloId fechaCompra'); 
        return res.status(200).send(compras);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

//obtener una compra por id
const getCompraById = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const compra = await Compra.findById(id);
        if (!compra) {
            return res.status(404).send({ error: true, message: "Compra not found" });
        }
        return res.status(200).send(compra);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

//actualizar compra
const updateCompra = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const updatedCompra = await Compra.findByIdAndUpdate(id, req.body, { new: true });
        if (!updatedCompra) {
            return res.status(404).send({ error: true, message: "Compra not found" });
        }
        return res.status(200).send({ message: "Compra updated successfully", compra: updatedCompra });
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

//eliminar compra
const deleteCompra = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const deletedCompra = await Compra.findByIdAndDelete(id);
        if (!deletedCompra) {
            return res.status(404).send({ error: true, message: "Compra not found" });
        }
        return res.status(200).send({ message: "Compra deleted successfully" });
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

module.exports = {
    regisrarCompra,
    getCompra,
    getComprasByUsuario,
    getCompraById,
    updateCompra,
    deleteCompra,
};
