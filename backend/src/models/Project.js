const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  descripcion: String,
  estado: { type: String, enum: ['planificacion', 'en_progreso', 'pausado', 'completado'], default: 'planificacion' },
  prioridad: { type: String, enum: ['baja', 'media', 'alta', 'critica'], default: 'media' },
  fechaInicio: { type: Date, default: Date.now },
  fechaFin: Date,
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  equipo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  progreso: { type: Number, default: 0, min: 0, max: 100 },
  color: { type: String, default: '#3B82F6' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
