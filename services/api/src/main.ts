import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Cloud Run injects PORT. Move this into a zod-validated env schema when config is added.
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
