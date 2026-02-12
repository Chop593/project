// ==========================================
// TASKFLOW API - Sistema de Gestión de Proyectos
// Proyecto: Base de Datos en la Nube - AWS
// ==========================================

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

// Inicializar Express
const app = express();

// ==========================================
// MIDDLEWARES DE SEGURIDAD
// ==========================================

// Helmet - Protección de headers HTTP
app.use(helmet());

// CORS - Permitir peticiones del frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger - Ver peticiones en consola
app.use(morgan('dev'));

// Rate Limiting - Prevenir ataques de fuerza bruta
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: {
    success: false,
    error: 'Demasiadas peticiones, intenta de nuevo más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// ==========================================
// CONEXIÓN A BASE DE DATOS
// ==========================================

const connectDB = async () => {
  try {
    const options = {};

    // Si estamos en AWS DocumentDB, agregar opciones SSL
    if (process.env.MONGODB_URI && process.env.MONGODB_URI.includes('docdb.amazonaws.com')) {
      const fs = require('fs');
      options.ssl = true;
      options.sslValidate = true;
      options.sslCA = fs.readFileSync('./global-bundle.pem');
      options.retryWrites = false;
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);
    
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ BASE DE DATOS CONECTADA');
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`📁 Database: ${conn.connection.name}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    
  } catch (error) {
    console.error('');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ ERROR DE CONEXIÓN A BASE DE DATOS');
    console.error(`📝 Mensaje: ${error.message}`);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('');
    process.exit(1);
  }
};

// Conectar a la base de datos
connectDB();

// ==========================================
// RUTAS BÁSICAS
// ==========================================

// Ruta de bienvenida/health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 TaskFlow API - Sistema de Gestión de Proyectos',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Conectada ✅' : 'Desconectada ❌'
  });
});

// Status de la API
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'online',
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1,
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// IMPORTAR RUTAS
// ==========================================

// ==========================================
// IMPORTAR RUTAS - CON DIAGNÓSTICO
// ==========================================

console.log('🔍 Intentando cargar rutas...');

try {
  console.log('📂 Cargando authRoutes...');
  const authRoutes = require('./src/routes/auth');
  console.log('✅ authRoutes cargado:', typeof authRoutes);
  
  console.log('📂 Cargando projectRoutes...');
  const projectRoutes = require('./src/routes/projects');
  console.log('✅ projectRoutes cargado:', typeof projectRoutes);
  
  console.log('📂 Cargando taskRoutes...');
  const taskRoutes = require('./src/routes/tasks');
  console.log('✅ taskRoutes cargado:', typeof taskRoutes);

  console.log('🔗 Conectando rutas al servidor...');
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/tasks', taskRoutes);
  
  console.log('✅ Todas las rutas conectadas');
} catch (error) {
  console.error('❌ Error al cargar rutas:', error.message);
  console.error('📍 Stack:', error.stack);
}


try {
  const authRoutes = require('./src/routes/auth');
  const projectRoutes = require('./src/routes/projects');
  const taskRoutes = require('./src/routes/tasks');

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/tasks', taskRoutes);
} catch (error) {
  console.error('❌ Error al cargar rutas:', error.message);
}

// ==========================================
// MANEJO DE ERRORES
// ==========================================

// Ruta no encontrada - debe ir DESPUÉS de todas las rutas
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    path: req.originalUrl,
    method: req.method
  });
});

// Error handler global
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 SERVIDOR INICIADO');
  console.log(`📍 Puerto: ${PORT}`);
  console.log(`🌍 Ambiente: ${process.env.NODE_ENV}`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');
  console.log('📝 Presiona Ctrl+C para detener el servidor');
  console.log('');
});

// Manejar cierre graceful
process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Cerrando servidor...');
  await mongoose.connection.close();
  console.log('✅ Conexiones cerradas');
  process.exit(0);
});

module.exports = app;
