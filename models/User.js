const { Schema, model } = require("mongoose");

const UserSchema = Schema({
    nombre: String,
    correo: String,
    contrasena: String,
    codigoOTP: String
},{
    timestamps: true
});

module.exports = model('User', UserSchema);