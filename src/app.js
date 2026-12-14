import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { specs } from './config/swagger.js';
import { connectDB } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import donorRoutes from './routes/donorRoutes.js'
import externalApiRoutes from './routes/externalApiRoutes.js';
import requestRoutes from './routes/requestsRoutes.js';
import { startMatchingCron } from './jobs/matchingCron.js';
import errorHandler from './middleware/errorHandler.js';
import facilityRoutes from './routes/facilityRoutes.js';
import requesterRoutes from './routes/requesterRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, { explorer: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes)
app.use('/api/external', externalApiRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/requesters', requesterRoutes);
app.use('/api/admins', adminRoutes);

// Handle 404 for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Central error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger documentation available at http://localhost:${PORT}/api-docs`);
      startMatchingCron();
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// const isMainModule =
//   process.argv[1] && import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, '/')}`).href;

// if (isMainModule) {
//   startServer();
// }

const __filename = fileURLToPath(import.meta.url);

const isMainModule = process.argv[1] && process.argv[1] === __filename;

if (isMainModule) {
  startServer();
}

export default app;
