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
                message: "Correo ya registrado"
            });
        }

        const salt = bcrypt.genSaltSync(10);              
        const hashedPassword = bcrypt.hashSync(contrasena, salt); 

        // Generamos el secreto OTP único para este usuario
        const otpSecret = speakeasy.generateSecret({
            name: `MiApp (${correo})`  // Esto hace que en la app diga "MiApp (correo)"
        });

        const user = new User({
            nombre,
            correo,
            contrasena: hashedPassword, 
            codigoOTP: otpSecret.base32// Guardamos el secreto OTP (en base32)
        });
        await user.save(); 

        // Generamos el código QR que el usuario debe escanear en Google Authenticator
        const qrCode = await qrcode.toDataURL(otpSecret.otpauth_url);

        // Respondemos con el QR (para que el frontend lo muestre) y el secreto (solo para pruebas)
        return res.status(201).json({
            message: "Usuario registrado correctamente",
            qrCode,              // El frontend mostrará este QR
            secret: otpSecret.base32 // ⚠ Solo para debug, no mostrar en producción
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: true,
            message: "Error interno"
        });
    }
};

const getUserByEmail = async (req = request, res = response) => {
    const { email } = req.params;
    try {
        const user = await User.findOne(email);
        if (!user) {
            return res.status(404).send({ error: true, message: "User not found" });
        }
        return res.status(200).send(user);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

const getUserByEmail = async (req = request, res = response) => {
    const { email } = req.params;
    try {
        const user = await User.findOne(email);
        if (!user) {
            return res.status(404).send({ error: true, message: "User not found" });
        }
        return res.status(200).send(user);
    } catch (error) {
        return res.status(500).send({ error: true, message: "Internal Error" });
    }
};

const login = async (req, res) => {
    try {
        const { correo, contrasena } = req.body;  

        const user = await User.findOne({ correo });
        if (!user) {
            return res.status(400).json({
                error: true,
                message: "Credenciales inválidas"
            });
        }

        const isMatch = bcrypt.compareSync(contrasena, user.contrasena);
        if (!isMatch) {
            return res.status(400).json({
                error: true,
                message: "Credenciales inválidas"
            });
        }

        // Generamos un token TEMPORAL (para el paso de OTP)
        const tempToken = jwt.sign(
            { id: user._id },               // En el payload ponemos el ID del usuario
            JWT_SECRET,
            { expiresIn: "30m" }             // Dura 5 minutos porque solo sirve para el OTP
        );

        return res.status(200).json({
            message: "Ingrese el código OTP",
            tempToken                        // El frontend debe pedir el OTP usando este token
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: true,
            message: "Error interno"
        });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { tempToken, otpCode } = req.body;    // Recibimos el token temporal y el código OTP

        // Verificamos el token temporal
        const decoded = jwt.verify(tempToken, JWT_SECRET);

        // Buscamos al usuario con el ID del token
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(400).json({
                error: true,
                message: "Usuario no encontrado"
            });
        }

        // Verificamos el código OTP
        const valid = speakeasy.totp.verify({
            secret: user.codigoOTP,           // El secreto guardado al registrar
            encoding: 'base32',
            token: otpCode,                    // El código que el usuario digitó
            window:1
        });

        if (!valid) {
            return res.status(400).json({
                error: true,
                message: "Código OTP inválido"
            });
        }

        // Si OTP válido, generamos el token definitivo
        const token = jwt.sign(
            { id: user._id, nombre: user.nombre },   // En el token ponemos datos del usuario
            JWT_SECRET,
            { expiresIn: "2h" }                     // Este token permite acceder a las rutas privadas
        );

        return res.status(200).json({
            message: "Autenticación exitosa",
            token                                    // Este token lo usa el frontend en las rutas privadas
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