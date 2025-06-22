const{Schema,model}=require("mongoose");

const VueloSchema = Schema({
  codigo: String,
  origen: {
    aeropuerto: String,
    pais: String,
    zonaHoraria: String
  },
  destino: {
    aeropuerto: String,
    pais: String,
    zonaHoraria: String
  },
  salidaUTC: Date,
  llegadaUTC: Date
}, { 
    timestamps: true 
});

module.exports=model('Vuelo',VueloSchema);