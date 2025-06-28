const cron = require('node-cron');
const Vuelo = require('../models/Vuelo');

const aeropuertos = [
  { aeropuerto: "Juan Santamaría", pais: "Costa Rica", zonaHoraria: "America/Costa_Rica" },
  { aeropuerto: "JFK", pais: "Estados Unidos", zonaHoraria: "America/New_York" },
  { aeropuerto: "Barajas", pais: "España", zonaHoraria: "Europe/Madrid" },
  { aeropuerto: "Heathrow", pais: "Reino Unido", zonaHoraria: "Europe/London" },
  { aeropuerto: "Ezeiza", pais: "Argentina", zonaHoraria: "America/Argentina/Buenos_Aires" },
  { aeropuerto: "El Dorado", pais: "Colombia", zonaHoraria: "America/Bogota" }
];

const generarCodigoVuelo = () => {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letras[Math.floor(Math.random() * letras.length)] +
         letras[Math.floor(Math.random() * letras.length)] +
         Math.floor(1000 + Math.random() * 9000);
};

const generarVuelo = async () => {
  const origen = aeropuertos[Math.floor(Math.random() * aeropuertos.length)];
  let destino;
  do {
    destino = aeropuertos[Math.floor(Math.random() * aeropuertos.length)];
  } while (destino.pais === origen.pais);

  const now = new Date();
  const salidaUTC = new Date(now.getTime() + Math.floor(Math.random() * 60) * 60000);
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
