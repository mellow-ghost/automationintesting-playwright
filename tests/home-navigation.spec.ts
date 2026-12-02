import { test, expect } from '../fixtures/test-fixtures';
import { loadTestData } from '../utils/dataLoader';
import { recordActual, rx } from '../utils/testHelpers';

const home = loadTestData<{ titlePattern: string; headingPattern: string }>('home.data.json');

test.describe('Home page & navigation', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('TC_01_Home_PageLoad_Valid | Home page loads with correct title and heading', async ({ page, homePage }) => {
    await expect(page).toHaveTitle(rx(home.titlePattern));
    await expect(homePage.mainHeading).toContainText(rx(home.headingPattern));

    recordActual(`Page title "${await page.title()}"; main heading "${(await homePage.mainHeading.innerText()).trim()}" displayed`);
  });

  test('TC_02_Home_RoomsDisplayed_Valid | Available rooms are listed with a Book now link', async ({ homePage }) => {
    await expect(homePage.roomBookLinks.first()).toBeVisible();
    const count = await homePage.roomBookLinks.count();
    expect(count).toBeGreaterThan(0);

    recordActual(`${count} "Book now" link(s) displayed in the rooms section`);
  });

  test('TC_03_Nav_ContactLink_Valid | "Contact" navigation link scrolls to the contact form', async ({ page, homePage }) => {
    await homePage.goToContactSection();

    await expect(page).toHaveURL(/#contact/i);
    await expect(homePage.nameInput).toBeInViewport();

    recordActual(`URL changed to ${page.url()}; contact form is in the viewport`);
  });

  test('TC_04_Nav_AdminLink_Valid | "Admin" navigation link opens the admin login page', async ({ page, homePage, adminPage }) => {
    await homePage.goToAdmin();

    await expect(page).toHaveURL(/\/admin/i);
    await expect(adminPage.loginButton).toBeVisible();

    recordActual(`Navigated to ${page.url()}; Login form displayed`);
  });
});
