const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  tipo: { type: String, enum: ['create', 'update', 'delete', 'assign', 'comment'], required: true },
  entidad: { type: String, enum: ['project', 'task', 'user'], required: true },
  entidadId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accion: String,
  cambios: mongoose.Schema.Types.Mixed
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
