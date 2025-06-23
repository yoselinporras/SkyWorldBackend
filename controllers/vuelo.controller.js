const { request, response } = require("express");
const Vuelo = require("../models/Vuelo");


const getVuelos = async (req = request, res = response) => {
    try {
        const vuelos = await Vuelo.find().select('codigo origen destino salidaUTC llegadaUTC');
        return res.status(200).send(vuelos);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

const getVueloById = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const vuelo = await Vuelo.findById(id);
        if (!vuelo) {
            return res.status(404).send({ error: true, message: "Vuelo not found" });
        }
        return res.status(200).send(vuelo);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

const createVuelo = async (req = request, res = response) => {
    try {
        const vuelo = new Vuelo(req.body);
        await vuelo.save();
        return res.status(201).send(vuelo);
    } catch (error) {
        return res.status(400).send({ error: true, message: "Invalid data", details: error.message });
    }
};

const updateVuelo = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const updatedVuelo = await Vuelo.findByIdAndUpdate(id, req.body, { new: true });
        if (!updatedVuelo) {
            return res.status(404).send({ error: true, message: "Vuelo not found" });
        }
        return res.status(200).send({ message: "Vuelo updated successfully", vuelo: updatedVuelo });
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

const deleteVuelo = async (req = request, res = response) => {
    const { id } = req.params;
    try {
        const deletedVuelo = await Vuelo.findByIdAndDelete(id);
        if (!deletedVuelo) {
            return res.status(404).send({ error: true, message: "Vuelo not found" });
        }
        return res.status(200).send({ message: "Vuelo deleted successfully" });
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

module.exports = {
    getVuelos,
    getVueloById,
    createVuelo,
    updateVuelo,
    deleteVuelo,
};
