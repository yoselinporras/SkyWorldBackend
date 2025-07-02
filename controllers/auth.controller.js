const bcrypt = require("bcrypt");       
const jwt = require("jsonwebtoken");      
const speakeasy = require("speakeasy");//generar y validar OTP
const qrcode = require("qrcode");//generar el QR que escanea el usuario
const User = require("../models/User");  

const JWT_SECRET = process.env.JWT_SECRET;  

const registerUser = async (req, res) => {
    try {
        const { nombre, correo, contrasena } = req.body; 

        const existingUser = await User.findOne({ correo });
        if (existingUser) {
            return res.status(400).json({
                error: true,
                code: "invalidEmail",
                message: "Correo ya registrado"
            });
        }

        const salt = bcrypt.genSaltSync(10);              
        const hashedPassword = bcrypt.hashSync(contrasena, salt); //INCRIPTA LA CONTRASEÑA

        const otpSecret = speakeasy.generateSecret({// Genera un secreto OTP único usando Speakeasy
            name: `SkyWorld (${correo})`  // Nombre Google Authenticator
        });

        const user = new User({
            nombre,
            correo,
            contrasena: hashedPassword, 
            codigoOTP: otpSecret.base32// Guarda el secreto OTP en base32
        });
        await user.save(); 

        // Genera el cpdigo QR 
        const qrCode = await qrcode.toDataURL(otpSecret.otpauth_url);

        
        return res.status(201).json({
            message: "Usuario registrado correctamente",
            qrCode,              
            secret: otpSecret.base32 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: true,
            message: "Error interno"
        });
    }
};
//Buscar usuario por correo
const getUserByEmail = async (req = request, res = response) => {
    const { email } = req.params;
    try {
        const user = await User.findOne({correo:email});
        if (!user) {
            return res.status(404).send({ error: true, message: "User not found" });
        }
        return res.status(200).send(user);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

// Inicio de sesión
const login = async (req, res) => {
    try {
        const { correo, contrasena } = req.body;  

        const user = await User.findOne({ correo });
        if (!user) {
            return res.status(400).json({
                error: true,
                code: "invalidLogin", 
                message: "Credenciales inválidas"
            });
        }
        // Verifica contraseña 
        const isMatch = bcrypt.compareSync(contrasena, user.contrasena);
        if (!isMatch) {
            return res.status(400).json({
                error: true,
                code: "invalidLogin",
                message: "Credenciales inválidas"
            });
        }

        // Genera un token temporal válido por 30 minutos
        const tempToken = jwt.sign(
            { id: user._id },               
            JWT_SECRET,
            { expiresIn: "30m" }      
        );

        return res.status(200).json({
            code: "codOTP",
            message: "Ingrese el código OTP",
            tempToken                        
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: true,
            message: "Error interno"
        });
    }
};
//Verificación de OTP
const verifyOtp = async (req, res) => {
    try {
        const { tempToken, otpCode } = req.body;   

        // Verificamos el token 
        const decoded = jwt.verify(tempToken, JWT_SECRET);

        // Buscamos al usuario con el ID del token
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(400).json({
                error: true,
                code: "invalidLogin",
                message: "Usuario no encontrado"
            });
        }

        // Verifica cpdigo OTP
        const valid = speakeasy.totp.verify({
            secret: user.codigoOTP,           
            encoding: 'base32',
            token: otpCode,     
            window:1
        });

        if (!valid) {
            return res.status(400).json({
                error: true,
                code: "invalidLogin",
                message: "Código OTP inválido"
            });
        }

        // OTP válido hace el token final valido por 2 horas
        const token = jwt.sign(
            { id: user._id, nombre: user.nombre },   
            JWT_SECRET,
            { expiresIn: "2h" }     
        );

        return res.status(200).json({
            message: "Autenticación exitosa",
            token                                 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: true,
            message: "Error interno"
        });
    }
};


module.exports = { registerUser,getUserByEmail, login , verifyOtp};