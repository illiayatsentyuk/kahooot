import "dotenv/config";
import "./instrument";

import { networkInterfaces } from "node:os";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { swaggerConfig } from "./config/swagger.config";
import { CustomLoggerService } from "./logger/custom-logger.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true,
  });
  app.useLogger(app.get(CustomLoggerService));
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const document = SwaggerModule.createDocument(app, swaggerConfig());
  SwaggerModule.setup("api", app, document);

  const port = Number(process.env.PORT) || 3000;
  // Without HOST, Node listens on every interface, so phones on the same
  // network can reach the game server during development.
  const host = process.env.HOST || undefined;
  if (host) await app.listen(port, host);
  else await app.listen(port);

  const logger = app.get(CustomLoggerService);
  for (const address of lanAddresses()) {
    logger.log(
      `Reachable on the network at http://${address}:${port}`,
      "Bootstrap",
    );
  }
}

function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((address) => address?.family === "IPv4" && !address.internal)
    .map((address) => address?.address ?? "")
    .filter(Boolean);
}
bootstrap();
