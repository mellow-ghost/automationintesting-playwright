import { test as base, expect } from '@playwright/test';
import { ENV } from '../config/env.config';
import { HomePage } from '../pages/HomePage';
import { AdminPage } from '../pages/AdminPage';
import { ReservationPage } from '../pages/ReservationPage';

type PageFixtures = {
  homePage: HomePage;
  adminPage: AdminPage;
  reservationPage: ReservationPage;
};

/**
 * Custom test object. Every spec imports { test, expect } from here instead of
 * '@playwright/test', so page objects are created once and injected into tests.
 */
export const test = base.extend<PageFixtures>({
  // Hide the welcome banner before any page loads
  context: async ({ context }, use) => {
    await context.addCookies([
      { name: ENV.bannerCookie.name, value: ENV.bannerCookie.value, url: ENV.baseURL },
    ]);
    await use(context);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },

  reservationPage: async ({ page }, use) => {
    await use(new ReservationPage(page));
  },
});

export { expect };
