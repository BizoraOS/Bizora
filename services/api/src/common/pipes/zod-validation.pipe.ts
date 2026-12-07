import {
  type ArgumentMetadata,
  BadRequestException,
  Injectable,
  type PipeTransform,
} from "@nestjs/common";
import { z } from "zod";

/**
 * Global validation pipe. For any parameter typed with a zodDto() class it:
 * - strips unknown keys (z.object) or rejects them (z.strictObject),
 * - rejects invalid input with a VALIDATION_FAILED error listing each issue,
 * - passes the parsed (coerced, defaulted) value to the handler.
 * Parameters without a zod schema pass through untouched.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const schema = schemaOf(metadata.metatype);
    if (schema === undefined) return value;

    const result = schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        code: "VALIDATION_FAILED",
        message: `Invalid request ${metadata.type}`,
        details: result.error.issues.map((issue) => ({
          path: issue.path.map(String).join("."),
          message: issue.message,
        })),
      });
    }
    return result.data;
  }
}

function schemaOf(metatype: unknown): z.ZodType | undefined {
  if (
    typeof metatype === "function" &&
    "schema" in metatype &&
    metatype.schema instanceof z.ZodType
  ) {
    return metatype.schema;
  }
  return undefined;
}
