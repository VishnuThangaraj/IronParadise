import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

function getClientOrigins(): string[] {
  const rawValues: string[] = [];

  if (process.env.CLIENT_ORIGIN) {
    rawValues.push(...process.env.CLIENT_ORIGIN.split(","));
  }

  if (process.env.CLIENT_ORIGINS) {
    rawValues.push(...process.env.CLIENT_ORIGINS.split(","));
  }

  const numberedKeys = Object.keys(process.env)
    .filter((key) => /^CLIENT_ORIGIN_\d+$/.test(key))
    .sort((a, b) => {
      const numA = Number(a.replace("CLIENT_ORIGIN_", ""));
      const numB = Number(b.replace("CLIENT_ORIGIN_", ""));
      return numA - numB;
    });

  for (const key of numberedKeys) {
    const val = process.env[key];
    if (val) {
      rawValues.push(...val.split(","));
    }
  }

  const origins = Array.from(
    new Set(
      rawValues
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    ),
  );

  if (origins.length === 0) {
    throw new Error(
      "Missing environment variable: CLIENT_ORIGIN (or CLIENT_ORIGIN_1, CLIENT_ORIGIN_2, ...)",
    );
  }

  return origins;
}

const CLIENT_ORIGINS = getClientOrigins();

const env = {
  PORT: Number(process.env.PORT) || 5000,

  PROJECT_VERSION: required("PROJECT_VERSION"),

  CLIENT_ORIGIN: CLIENT_ORIGINS[0]!,
  CLIENT_ORIGINS,

  MONGO_URI: required("MONGO_URI"),

  JWT_SECRET: required("JWT_SECRET"),

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "1d",

  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET + "_refresh",

  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ?? "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? "",
};

export default env;
