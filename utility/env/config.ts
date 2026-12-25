/**
 * Environment configuration module.
 *
 * Reads the application's public base URL from `.env` and provides a
 * centralized configuration object. Authentication is built into the app
 * itself, no external service URLs are needed anymore.
 */

type EnvironmentName = "development" | "production";

interface EnvironmentConfig {
  /** Current environment name. */
  env: EnvironmentName;
  /** Whether the application is running in development mode. */
  isDevelopment: boolean;
  /** The application's own public base URL. */
  appBaseUrl: string;
}

const PRODUCTION_DEFAULTS = {
  appBaseUrl: "https://pocket.rezakelidari.ir",
} as const;

const DEVELOPMENT_DEFAULTS = {
  appBaseUrl: "http://localhost:3000",
} as const;

function resolveEnvironment(): EnvironmentName {
  const raw = process.env.APP_ENV?.trim().toLowerCase();
  return raw === "development" ? "development" : "production";
}

function getEnvironmentConfig(): EnvironmentConfig {
  const env = resolveEnvironment();
  const isDevelopment = env === "development";
  const defaults = isDevelopment ? DEVELOPMENT_DEFAULTS : PRODUCTION_DEFAULTS;

  return {
    env,
    isDevelopment,
    appBaseUrl: process.env.APP_BASE_URL?.trim() || defaults.appBaseUrl,
  };
}

export const envConfig = getEnvironmentConfig();
