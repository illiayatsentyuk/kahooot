import { DocumentBuilder, OpenAPIObject } from "@nestjs/swagger";

export function swaggerConfig(): Omit<OpenAPIObject, "paths"> {
  return new DocumentBuilder()
    .setTitle("Tehno-Status")
    .setDescription("Tehno-Status API")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Access token JWT (Authorization: Bearer or accessToken cookie)",
      },
      "access-token",
    )
    .setVersion("1.0.0")
    .build();
}
