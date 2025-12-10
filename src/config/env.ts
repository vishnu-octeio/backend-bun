// Load environment variables
function getEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

export const config = {
  port: parseInt(getEnv("PORT", "3000"), 10),
  nodeEnv: getEnv("NODE_ENV", "development"),
  database: {
    // PostgreSQL configuration
    host: getEnv("DB_HOST", "localhost"),
    port: parseInt(getEnv("DB_PORT", "5432"), 10),
    name: getEnv("DB_NAME", "postgres"),
    user: getEnv("DB_USER", "postgres"),
    password: getEnv("DB_PASSWORD", ""),
    // Connection string
    get connectionString() {
      return `postgresql://${this.user}:${this.password}@${this.host}:${this.port}/${this.name}`;
    },
  },
  cors: {
    origin: getEnv("CORS_ORIGIN", "*"),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  },
  whatsapp: {
    apiUrl: getEnv("WHATSAPP_API_URL", ""),
    apiToken: getEnv("WHATSAPP_API_TOKEN", ""),
    verifyToken: getEnv("WHATSAPP_VERIFY_TOKEN", ""),
    defaultTo: getEnv("WHATSAPP_DEFAULT_TO", ""),
  },
} as const;

