import { plainToInstance } from "class-transformer";
import { type ValidationError, validate } from "class-validator";
import { GameError } from "./game.errors";

type DtoClass<T> = new () => T;

function firstMessage(errors: ValidationError[], path = ""): string {
  const [error] = errors;
  if (!error) return "Invalid payload";

  const property = path ? `${path}.${error.property}` : error.property;
  const constraint = error.constraints && Object.values(error.constraints)[0];
  if (constraint) return constraint;
  return firstMessage(error.children ?? [], property);
}

/**
 * Validates a socket payload against a DTO. The global ValidationPipe only
 * covers HTTP routes, so gateway handlers call this explicitly.
 */
export async function validatePayload<T extends object>(
  dto: DtoClass<T>,
  payload: unknown,
): Promise<T> {
  if (!payload || typeof payload !== "object") {
    throw new GameError("VALIDATION_FAILED", "Payload must be an object");
  }

  const instance = plainToInstance(dto, payload);
  const errors = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  if (errors.length > 0) {
    throw new GameError("VALIDATION_FAILED", firstMessage(errors));
  }
  return instance;
}
