const cron = require('node-cron');
const Vuelo = require('../models/Vuelo');
const aeropuertos = require("./aeropuertos");

// Genera un código único para el vuelo 
const generarCodigoVuelo = () => {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letras[Math.floor(Math.random() * letras.length)] +
         letras[Math.floor(Math.random() * letras.length)] +
         Math.floor(1000 + Math.random() * 9000);
};

// Genera un vuelo ramdom y guarda 
const generarVuelo = async () => {
  const origen = aeropuertos[Math.floor(Math.random() * aeropuertos.length)];
  let destino;
  // verifica destino sea diferente al origen
  do {
    destino = aeropuertos[Math.floor(Math.random() * aeropuertos.length)];
  } while (destino.pais === origen.pais);

  const now = new Date();
  // hora de salida random
  const salidaUTC = new Date(now.getTime() + Math.floor(Math.random() * 60) * 60000);
  // hora de llegada random entre 1 y 8 horas despues de la salida
  const llegadaUTC = new Date(salidaUTC.getTime() + (1 + Math.floor(Math.random() * 8)) * 3600000);

  const vuelo = new Vuelo({
    codigo: generarCodigoVuelo(),
    origen,
    destino,
    salidaUTC,
    llegadaUTC
  });

  await vuelo.save();
  console.log(`✈ Vuelo generado automáticamente: ${vuelo.codigo}`);
};

// cronjob cada minuto creando un vuelo
const iniciarCronDeVuelos = () => {
  cron.schedule('* * * * *', async () => {
    try {
      await generarVuelo();
    } catch (err) {
      console.error("Error generando vuelo:", err.message);
    }
  });
};

module.exports = {
  iniciarCronDeVuelos
};
