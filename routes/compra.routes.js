const express=require("express");
const { getCompra, getCompraById, regisrarCompra, updateCompra, deleteCompra } = require("../controllers/compra.controller");
const router=express.Router();
const verifyToken = require("../middlewares/auth.middleware")

router.get("/",verifyToken, getCompra);
router.get("/:id", verifyToken, getCompraById);
router.post("/", verifyToken, regisrarCompra);
router.put("/:id",verifyToken, updateCompra);
router.delete("/:id",verifyToken, deleteCompra);

module.exports=router;