const supportedDatabaseTypes = ['sqlite', 'postgres'];

function validateBoolean(value: string, name: string): string {
  if (value !== 'true' && value !== 'false') {
    throw new Error(`${name} debe ser true o false`);
  }
  return value;
}

function validatePort(value: string, name: string): string {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} debe ser un puerto válido`);
  }
  return value;
}

function validateIntegerRange(
  value: string,
  name: string,
  minimum: number,
  maximum: number,
): string {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`${name} debe estar entre ${minimum} y ${maximum}`);
  }
  return value;
}

function validateTimeZone(value: string): string {
  try {
    new Intl.DateTimeFormat('es-CO', { timeZone: value }).format();
    return value;
  } catch {
    throw new Error('APP_TIME_ZONE debe ser una zona horaria válida');
  }
}

function getRequiredValue(
  environment: Record<string, string | undefined>,
  name: string,
): string {
  const value = environment[name]?.trim();
  if (!value) {
    throw new Error(`${name} es obligatorio`);
  }
  return value;
}

export function validateEnvironment(
  environment: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const databaseType = environment.DB_TYPE ?? 'sqlite';
  const nodeEnvironment = environment.NODE_ENV ?? 'development';
  const isProduction = nodeEnvironment === 'production';
  if (!supportedDatabaseTypes.includes(databaseType)) {
    throw new Error(`DB_TYPE no soportado: ${databaseType}`);
  }

  const validatedEnvironment = {
    ...environment,
    NODE_ENV: nodeEnvironment,
    PORT: validatePort(environment.PORT ?? '3000', 'PORT'),
    DB_TYPE: databaseType,
    DB_SYNCHRONIZE: validateBoolean(
      environment.DB_SYNCHRONIZE ?? (isProduction ? 'false' : 'true'),
      'DB_SYNCHRONIZE',
    ),
    DB_LOGGING: validateBoolean(
      environment.DB_LOGGING ?? 'false',
      'DB_LOGGING',
    ),
    SESSION_SECRET: isProduction
      ? getRequiredValue(environment, 'SESSION_SECRET')
      : (environment.SESSION_SECRET ?? 'nutrifit-local-development-secret'),
    ADMIN_NAME: environment.ADMIN_NAME ?? 'Administrador NutriFit',
    ADMIN_EMAIL: environment.ADMIN_EMAIL ?? 'admin@nutrifit.local',
    ADMIN_PASSWORD: isProduction
      ? getRequiredValue(environment, 'ADMIN_PASSWORD')
      : (environment.ADMIN_PASSWORD ?? 'Nutr1Fit-Local-2026!'),
    APP_TIME_ZONE: validateTimeZone(
      environment.APP_TIME_ZONE ?? 'America/Bogota',
    ),
    ACHIEVEMENT_MIN_COMPLETION_PERCENTAGE: validateIntegerRange(
      environment.ACHIEVEMENT_MIN_COMPLETION_PERCENTAGE ?? '50',
      'ACHIEVEMENT_MIN_COMPLETION_PERCENTAGE',
      1,
      100,
    ),
  };

  if (isProduction && String(validatedEnvironment.SESSION_SECRET).length < 32) {
    throw new Error('SESSION_SECRET debe tener al menos 32 caracteres');
  }
  if (isProduction && String(validatedEnvironment.ADMIN_PASSWORD).length < 12) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 12 caracteres');
  }

  if (databaseType === 'sqlite') {
    return {
      ...validatedEnvironment,
      DB_DATABASE: environment.DB_DATABASE ?? 'data/nutrifit.sqlite',
    };
  }

  return {
    ...validatedEnvironment,
    DB_HOST: getRequiredValue(environment, 'DB_HOST'),
    DB_PORT: validatePort(environment.DB_PORT ?? '5432', 'DB_PORT'),
    DB_USERNAME: getRequiredValue(environment, 'DB_USERNAME'),
    DB_PASSWORD: getRequiredValue(environment, 'DB_PASSWORD'),
    DB_DATABASE: getRequiredValue(environment, 'DB_DATABASE'),
  };
}
