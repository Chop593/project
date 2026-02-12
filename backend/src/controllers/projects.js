const Project = require('../models/Project');
const Activity = require('../models/Activity');

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('manager', 'nombre email avatar')
      .populate('equipo', 'nombre email avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('manager', 'nombre email avatar')
      .populate('equipo', 'nombre email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proyecto no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.createProject = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;
    req.body.manager = req.user.id;

    const project = await Project.create(req.body);

    await Activity.create({
      tipo: 'create',
      entidad: 'project',
      entidadId: project._id,
      userId: req.user.id,
      accion: `Creó el proyecto "${project.nombre}"`
    });

    res.status(201).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proyecto no encontrado'
      });
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await Activity.create({
      tipo: 'update',
      entidad: 'project',
      entidadId: project._id,
      userId: req.user.id,
      accion: `Actualizó el proyecto "${project.nombre}"`,
      cambios: req.body
    });

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Proyecto no encontrado'
      });
    }

    await project.deleteOne();

    await Activity.create({
      tipo: 'delete',
      entidad: 'project',
      entidadId: project._id,
      userId: req.user.id,
      accion: `Eliminó el proyecto "${project.nombre}"`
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
