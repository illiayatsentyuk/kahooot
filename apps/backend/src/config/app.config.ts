import { registerAs } from "@nestjs/config";

export default registerAs("app", () => ({
  port: Number(process.env.PORT) || 3000,
  appEnv: process.env.APP_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
}));
