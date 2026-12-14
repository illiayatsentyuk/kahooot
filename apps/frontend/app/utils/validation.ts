import type { TypedSchema, TypedSchemaError } from "vee-validate";
import type { z } from "zod";

/**
 * Adapts a Zod 4 schema to VeeValidate's typed schema. `@vee-validate/zod` only
 * supports Zod 3, so the project ships its own thin adapter.
 */
export function toZodTypedSchema<TSchema extends z.ZodType>(
  schema: TSchema,
): TypedSchema<z.input<TSchema>, z.output<TSchema>> {
  return {
    __type: "VVTypedSchema",
    async parse(values) {
      const result = await schema.safeParseAsync(values);
      if (result.success) return { value: result.data, errors: [] };

      const errorsByPath = new Map<string, string[]>();
      for (const issue of result.error.issues) {
        const path = issue.path.join(".");
        errorsByPath.set(path, [...(errorsByPath.get(path) ?? []), issue.message]);
      }

      const errors: TypedSchemaError[] = [...errorsByPath].map(([path, messages]) => ({
        path,
        errors: messages,
      }));
      return { errors };
    },
  };
}
