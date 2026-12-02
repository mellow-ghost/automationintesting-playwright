import { Locator, Page, Response } from '@playwright/test';
import { BasePage } from './BasePage';

/** Admin login screen + the navigation shown after a successful login. */
export class AdminPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly logoutLink: Locator;
  readonly messagesLink: Locator;

  constructor(page: Page) {
    super(page);

    this.usernameInput = page.locator('#username').or(page.getByLabel(/username/i)).first();
    this.passwordInput = page.locator('#password').or(page.getByLabel(/password/i)).first();
    this.loginButton = page.locator('#doLogin').or(page.getByRole('button', { name: /^login$/i })).first();

    this.logoutLink = page
      .getByRole('link', { name: /logout/i })
      .or(page.getByRole('button', { name: /logout/i }))
      .first();
    this.messagesLink = page.getByRole('link', { name: /messages/i }).first();
  }

  async open(): Promise<void> {
    await super.open('/admin');
  }

  /**
   * Types the credentials and presses Login.
   * Returns the response of the auth API call (or null if the page never called it),
   * so tests can assert on a real signal instead of sleeping.
   */
  async login(username: string, password: string, apiTimeout = 10_000): Promise<Response | null> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);

    const authCall = this.page
      .waitForResponse((r) => r.url().includes('/auth/login'), { timeout: apiTimeout })
      .catch(() => null);
    await this.loginButton.click();
    return authCall;
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  async openMessages(): Promise<void> {
    await this.messagesLink.click();
  }

  /** A row / cell on the admin Messages screen that contains the given text. */
  messageWithText(text: string): Locator {
    return this.page.getByText(text).first();
  }
}
