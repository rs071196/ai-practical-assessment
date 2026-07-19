const { z } = require('zod');

function validate(schema, property = 'body') {
  const schemas =
    typeof schema?.safeParse === 'function'
      ? { [property]: schema }
      : schema;

  return (req, res, next) => {
    try {
      for (const [source, zodSchema] of Object.entries(schemas)) {
        const parsed = zodSchema.parse(req[source]);
        req[source] = parsed;
      }
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const validationError = new Error(
          err.issues.map((issue) => issue.message).join('; ')
        );
        validationError.statusCode = 400;
        return next(validationError);
      }
      next(err);
    }
  };
}

module.exports = validate;
