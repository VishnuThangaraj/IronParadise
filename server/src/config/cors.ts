import { type CorsOptions } from "cors";
import env from "./env.js";

const allowedOrigins = env.CLIENT_ORIGINS;

console.log(`CORS configured for Client Origins >> ${allowedOrigins.join(", ")}`);

const corsOptions: CorsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) => {
    const normalizedOrigin = origin?.trim().replace(/\/+$/, "");
    if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true,
};

export default corsOptions;
