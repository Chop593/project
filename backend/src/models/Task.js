const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true },
  descripcion: String,
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  asignadoA: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  estado: { type: String, enum: ['pendiente', 'en_progreso', 'revision', 'completada'], default: 'pendiente' },
  prioridad: { type: String, enum: ['baja', 'media', 'alta', 'critica'], default: 'media' },
  fechaVencimiento: Date,
  subtareas: [{ titulo: String, completada: { type: Boolean, default: false } }],
  etiquetas: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
