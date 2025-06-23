const express = require("express");
const {getVuelos,getVueloById,createVuelo,updateVuelo,deleteVuelo} = require("../controllers/vuelo.controller"); 

const router = express.Router();

router.get("/", getVuelos);
router.get("/:id", getVueloById);
router.post("/", createVuelo);
router.put("/:id", updateVuelo);
router.delete("/:id", deleteVuelo);

module.exports = router;
