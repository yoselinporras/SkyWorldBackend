const express=require('express');
const cors=require('cors');
const { connectToDatabase } = require('./db/config');
const app=express();
const PORT=process.env.PORT||3001;
const { iniciarCronDeVuelos } = require('./cronjob/vuelos.cronjob');


connectToDatabase();
//iniciarCronDeVuelos();

app.use(express.json());
app.use(cors());

app.get("/",(req,res)=>{
    return res.status(200).send("hola mundoo");
})

app.use("/users",require("./routes/auth.routes"));
app.use("/compras",require("./routes/compra.routes"));
app.use("/vuelos",require("./routes/vuelo.routes"));

app.listen(PORT,()=>{
    console.log(`API corriendo en el puerto ${PORT}`);
})