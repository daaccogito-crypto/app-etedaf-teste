function validate(schema, target = 'body') {
  return (req, res, next) => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      const firstMessage = details[0]?.message || 'Dados inválidos.';
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: firstMessage,
        error: firstMessage,
        details,
      });
    }

    req[target] = parsed.data;
    return next();
  };
}

module.exports = {
  validate,
};
