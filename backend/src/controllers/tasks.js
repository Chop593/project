const Task = require('../models/Task');
const Activity = require('../models/Activity');

exports.getTasks = async (req, res) => {
  try {
    const { projectId, estado, asignadoA } = req.query;
    
    let filter = {};
    if (projectId) filter.projectId = projectId;
    if (estado) filter.estado = estado;
    if (asignadoA) filter.asignadoA = asignadoA;

    const tasks = await Task.find(filter)
      .populate('projectId', 'nombre color')
      .populate('asignadoA', 'nombre email avatar')
      .populate('createdBy', 'nombre')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('projectId', 'nombre color')
      .populate('asignadoA', 'nombre email avatar')
      .populate('createdBy', 'nombre');

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.createTask = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;

    const task = await Task.create(req.body);

    await Activity.create({
      tipo: 'create',
      entidad: 'task',
      entidadId: task._id,
      userId: req.user.id,
      accion: `Creó la tarea "${task.titulo}"`
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await Activity.create({
      tipo: 'update',
      entidad: 'task',
      entidadId: task._id,
      userId: req.user.id,
      accion: `Actualizó la tarea "${task.titulo}"`
    });

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    await task.deleteOne();

    await Activity.create({
      tipo: 'delete',
      entidad: 'task',
      entidadId: task._id,
      userId: req.user.id,
      accion: `Eliminó la tarea "${task.titulo}"`
    });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
