import { Locator, Page } from '@playwright/test';

/**
 * Parent of every page object. Holds behaviour shared by all pages.
 * Page objects only expose locators and actions - assertions live in the spec files.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async open(path: string = '/'): Promise<void> {
    await this.page.goto(path);
    await this.dismissBannerIfPresent();
  }

  /** Closes the "Let me hack" welcome banner if this version of the site shows it. */
  protected async dismissBannerIfPresent(): Promise<void> {
    const banner = this.page.getByRole('button', { name: /let me hack/i });
    if (await banner.isVisible()) {
      await banner.click();
    }
  }

  /** Generic container the site uses to show validation / error messages. */
  get alertMessages(): Locator {
    return this.page.locator('.alert-danger, [role="alert"]');
  }

  get currentUrl(): string {
    return this.page.url();
  }
}
