/**
 * Central place for environment settings.
 * Override any value from the terminal, e.g.  BASE_URL=http://localhost:8080 npx playwright test
 */
export const ENV = {
  baseURL: process.env.BASE_URL ?? 'https://automationintesting.online',

  // Public demo credentials published on the site's own README / admin page
  admin: {
    username: process.env.ADMIN_USER ?? 'admin',
    password: process.env.ADMIN_PASS ?? 'password',
  },

  // Timeouts in milliseconds 
  timeouts: {
    test: 60_000,
    expect: 10_000,
    action: 15_000,
    navigation: 30_000,
  },

  // The demo site shows a one-time welcome banner; this cookie keeps it hidden.
  bannerCookie: { name: 'banner', value: 'true' },
} as const;
