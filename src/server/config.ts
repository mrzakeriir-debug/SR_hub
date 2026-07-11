/**
 * Application configuration
 * Values are loaded from environment variables
 */

export const config = {
  // Server
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: (process.env.NODE_ENV || 'development') as 'development' | 'staging' | 'production',

  // Database (PostgreSQL)
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://localhost/sr_hub',

  // API Keys
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '24h',

  // Redis (for caching)
  REDIS_URL: process.env.REDIS_URL,

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  // Feature Flags
  ENABLE_AUTH: process.env.ENABLE_AUTH === 'true',
  ENABLE_DATABASE: process.env.ENABLE_DATABASE === 'true',
};

/**
 * Validate critical configuration on startup
 */
export function validateConfig(): void {
  const required = [
    'NODE_ENV',
    'PORT',
  ];

  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (config.NODE_ENV === 'production' && config.JWT_SECRET === 'dev-secret-key-change-in-production') {
    throw new Error('JWT_SECRET must be set in production!');
  }
}
