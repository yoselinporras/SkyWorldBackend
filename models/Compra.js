const { Schema, model } = require("mongoose");

const CompraSchema = Schema({
    usuarioId: { type: Schema.Types.ObjectId, ref: 'Usuario' },
    vueloId:   { type: Schema.Types.ObjectId, ref: 'Vuelo' },
    fechaCompra: { type: Date, default: Date.now }
}, 
{
    timestamps: true
});

module.exports = model('Compra', CompraSchema);
