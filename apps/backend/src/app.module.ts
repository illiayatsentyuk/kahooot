import { randomUUID } from "node:crypto";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { SentryModule } from "@sentry/nestjs/setup";
import type { Request } from "express";
import { ClsModule } from "nestjs-cls";
import { join } from "path";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AppExceptionFilter } from "./common/filters/exception.filter";
import appConfig from "./config/app.config";
import { swaggerConfig } from "./config/swagger.config";
import { TransformInterceptor } from "./interceptors/transform.interceptor";
import { CustomLoggerModule } from "./logger/custom-logger.module";
import { LoggerExampleController } from "./logger/logger-example.controller";
import { LoggerExampleService } from "./logger/logger-example.service";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [
    CustomLoggerModule,
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        debug: false,
        setup: (cls, req: Request) => {
          const header = req.headers["x-request-id"];
          const requestId = Array.isArray(header) ? header[0] : header;

          cls.set("queryId", requestId || randomUUID());
        },
      },
    }),
    ConfigModule.forRoot({
      envFilePath: join(__dirname, "..", ".env"),
      load: [appConfig, swaggerConfig],
      cache: true,
      isGlobal: true,
    }),
    SentryModule.forRoot(),
    PrismaModule,
  ],
  controllers: [AppController, LoggerExampleController],
  providers: [
    AppService,
    LoggerExampleService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AppExceptionFilter,
    },
  ],
})
export class AppModule {}
