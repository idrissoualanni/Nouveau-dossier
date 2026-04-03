import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Définir un taux de d'échantillonnage de 1.0 pour capturer 100% des erreurs
  // Ajuster à 0.1 en production pour limiter les coûts
  tracesSampleRate: 1.0,

  // Définir un taux d'échantillonnage pour le Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Masquer les données sensibles
  beforeSend(event) {
    if (event.request && event.request.data) {
      delete event.request.data; // Ne pas envoyer le contenu des formulaires
    }
    return event;
  },
});
