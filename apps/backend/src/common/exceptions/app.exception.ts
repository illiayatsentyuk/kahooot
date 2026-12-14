import { HttpException, HttpStatus } from "@nestjs/common";

export interface AppExceptionPayload {
  code: number;
  message: string;
  details?: string;
  [key: string]: unknown;
}

export abstract class AppException extends HttpException {
  constructor(status: HttpStatus, payload: AppExceptionPayload) {
    super(payload, status);
  }
}
