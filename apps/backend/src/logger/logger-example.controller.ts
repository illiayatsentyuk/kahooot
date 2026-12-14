import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import {
  type LoggerExampleResult,
  LoggerExampleService,
} from "./logger-example.service";

@ApiTags("examples")
@Controller("examples/logger")
export class LoggerExampleController {
  constructor(private readonly example: LoggerExampleService) {}

  @Get()
  @ApiOperation({
    summary: "Write one sample line at every logger level",
  })
  @ApiQuery({ name: "skip", required: false, example: "1" })
  public show(@Query("skip") skip?: string): LoggerExampleResult {
    return this.example.run(skip === "1");
  }

  @Get("fail")
  @ApiOperation({
    summary: "Throw so the exception filter logs the error",
  })
  public fail(): never {
    return this.example.fail();
  }
}
