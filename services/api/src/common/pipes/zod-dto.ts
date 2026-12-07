import type { z } from "zod";

export interface ZodDtoClass<T extends z.ZodType = z.ZodType> {
  new (): z.output<T>;
  readonly schema: T;
}

/**
 * Turns a zod schema into a DTO class that ZodValidationPipe validates against.
 * Use z.strictObject for request bodies so unknown keys are rejected.
 *
 *   export class CreateCustomerDto extends zodDto(
 *     z.strictObject({ name: z.string().min(1) }),
 *   ) {}
 */
export function zodDto<T extends z.ZodType>(schema: T): ZodDtoClass<T> {
  // A class (not a plain object) so Nest exposes it as the parameter's metatype.
  // eslint-disable-next-line @typescript-eslint/no-extraneous-class -- carrier for the static schema
  class Dto {
    static readonly schema = schema;
  }
  return Dto as unknown as ZodDtoClass<T>;
}
