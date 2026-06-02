import ApiError from "../utils/ApiError.js";

/**
 * Build an Express middleware that validates one or more request parts against
 * Zod schemas. Replaces req parts with parsed (typed/coerced) values.
 *
 *   validate({ body: zod, params: zod, query: zod })
 */
export default function validate(schemas) {
  return (req, _res, next) => {
    try {
      for (const key of ["body", "params", "query"]) {
        if (schemas[key]) {
          const parsed = schemas[key].safeParse(req[key]);
          if (!parsed.success) {
            return next(ApiError.badRequest("Invalid request", parsed.error.flatten()));
          }
          req[key] = parsed.data;
        }
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
