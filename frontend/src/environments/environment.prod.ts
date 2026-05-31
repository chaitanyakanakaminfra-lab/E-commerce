// src/environments/environment.prod.ts  — Production (points to backend K8s service)
export const environment = {
  production: true,
  apiUrl: '/api',   // Nginx proxies /api → backend service
};
