import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';

export const configureSecurityHeaders = (app) => {
  // Set security HTTP headers
  app.use(helmet());

  // Data sanitization against NoSQL query injection
  app.use(
    mongoSanitize({
      replaceWith: '_',
    })
  );
};
