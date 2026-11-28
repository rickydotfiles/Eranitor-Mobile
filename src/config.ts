/**
 * API base URL.
 * The mobile app talks to the same Spring Boot backend used by the web site
 * (https://eranitor-backend.onrender.com). Override it with
 * EXPO_PUBLIC_API_URL when running a local API:
 * - Android emulator: http://10.0.2.2:8080
 * - iOS simulator: http://localhost:8080
 * - Physical device: http://<LAN-IP>:8080
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'https://eranitor-backend.onrender.com';

/** Dev-only fixture mode. Never enable in production builds. */
export const USE_DEMO = process.env.EXPO_PUBLIC_DEMO === '1';

export const APP_NAME = 'ERANITOR';
