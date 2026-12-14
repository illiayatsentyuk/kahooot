import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
import { CustomLoggerService } from "../logger/custom-logger.service";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(
    config: ConfigService,
    private readonly logger: CustomLoggerService,
  ) {
    const connectionString = config.getOrThrow<string>("DATABASE_URL");
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log("Database connected", PrismaService.name);
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log("Database disconnected", PrismaService.name);
  }
}
