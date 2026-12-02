import { test, expect } from '../fixtures/test-fixtures';
import { loadTestData } from '../utils/dataLoader';
import { uniqueSubject } from '../utils/dataGenerator';
import { recordActual } from '../utils/testHelpers';

interface Credentials { username: string; password: string }
const admin = loadTestData<{
  valid: Credentials;
  wrongPassword: Credentials;
  wrongCase: Credentials;
  empty: Credentials;
  messageSubjectPrefix: string;
}>('admin.data.json');
const contact = loadTestData<{ valid: any }>('contact.data.json');

test.describe('Admin panel', () => {
  test.beforeEach(async ({ adminPage }) => {
    await adminPage.open();
  });

  // ---------------------------------------------------------------- POSITIVE
  test('TC_07_Admin_Login_Valid | Admin logs in with valid credentials', async ({ adminPage }) => {
    const response = await adminPage.login(admin.valid.username, admin.valid.password);

    expect(response, 'auth API should be called on login').not.toBeNull();
    expect(response!.ok()).toBeTruthy();
    await expect(adminPage.logoutLink).toBeVisible();
    await expect(adminPage.loginButton).toBeHidden();

    recordActual(`Auth API responded ${response!.status()}; admin panel opened and Logout link is displayed`);
  });

  test('TC_08_Admin_Logout_Valid | Logged-in admin can log out', async ({ page, adminPage }) => {
    await adminPage.login(admin.valid.username, admin.valid.password);
    await expect(adminPage.loginButton).toBeHidden();

    await adminPage.logout();

    // Logout takes the user back to the public home page ...
    await expect(page).not.toHaveURL(/\/admin/);
    // ... and the session is really gone: opening /admin shows the login form again
    await adminPage.open();
    await expect(adminPage.loginButton).toBeVisible();

    recordActual('Logout redirected to the home page; opening /admin shows the login form again');
  });

  test('TC_09_Admin_ContactMessageVisible_Valid | Message sent from Contact form appears in admin Messages', async ({ homePage, adminPage }) => {
    const subject = uniqueSubject(admin.messageSubjectPrefix);

    // 1) guest sends a message
    await homePage.open();
    await homePage.sendMessage({ ...contact.valid, subject });
    await expect(homePage.successMessage).toBeVisible();

    // 2) admin opens Messages and looks for it
    await adminPage.open();
    await adminPage.login(admin.valid.username, admin.valid.password);
    await adminPage.openMessages();

    await expect(adminPage.messageWithText(subject)).toBeVisible();

    recordActual(`Message with subject "${subject}" is listed on the admin Messages screen`);
  });

  // ---------------------------------------------------------------- NEGATIVE
  test('TC_16_Admin_WrongPassword_Invalid | Login fails with a wrong password', async ({ page, adminPage }) => {
    const response = await adminPage.login(admin.wrongPassword.username, admin.wrongPassword.password);

    expect(response, 'auth API should be called on login').not.toBeNull();
    expect(response!.ok()).toBeFalsy();
    await expect(adminPage.loginButton).toBeVisible();
    await expect(page).toHaveURL(/\/admin/);

    recordActual(`Auth API responded ${response!.status()}; user stays on the login screen`);
  });

  test('TC_17_Admin_PasswordCase_Invalid | Password is case-sensitive (PASSWORD is rejected)', async ({ page, adminPage }) => {
    const response = await adminPage.login(admin.wrongCase.username, admin.wrongCase.password);

    expect(response, 'auth API should be called on login').not.toBeNull();
    expect(response!.ok()).toBeFalsy();
    await expect(adminPage.loginButton).toBeVisible();
    await expect(page).toHaveURL(/\/admin/);

    recordActual(`Auth API responded ${response!.status()}; user stays on the login screen`);
  });

  test('TC_18_Admin_EmptyCredentials_Invalid | Login fails when username and password are empty', async ({ page, adminPage }) => {
    const response = await adminPage.login(admin.empty.username, admin.empty.password, 3_000);

    if (response) {
      expect(response.ok()).toBeFalsy();
    }
    await expect(adminPage.loginButton).toBeVisible();
    await expect(page).toHaveURL(/\/admin/);

    recordActual(
      response
        ? `Auth API responded ${response.status()}; user stays on the login screen`
        : 'Request blocked on the page; user stays on the login screen'
    );
  });
});
