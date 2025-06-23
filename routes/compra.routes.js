const express=require("express");
const { getCompra, getCompraById, regisrarCompra, updateCompra, deleteCompra } = require("../controllers/compra.controller");
const router=express.Router();

router.get("/", getCompra);
router.get("/:id", getCompraById);
router.post("/", regisrarCompra);
router.put("/:id", updateCompra);
router.delete("/:id", deleteCompra);

module.exports=router;