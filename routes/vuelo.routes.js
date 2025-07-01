const express = require("express");
const {getVuelos,getVueloById,createVuelo,updateVuelo,deleteVuelo} = require("../controllers/vuelo.controller"); 
const verifyToken = require("../middlewares/auth.middleware")
const router = express.Router();


router.get("/",verifyToken, getVuelos);
router.get("/:id",verifyToken, getVueloById);
router.post("/",verifyToken, createVuelo);
router.put("/:id",verifyToken, updateVuelo);
router.delete("/:id",verifyToken, deleteVuelo);

module.exports = router;
