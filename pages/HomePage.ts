import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/** Home page of Shady Meadows B&B: navigation bar, room list and the "Contact" form. */
export class HomePage extends BasePage {
  // ----- page-level -----
  readonly mainHeading: Locator;
  readonly roomBookLinks: Locator;

  // ----- contact form -----
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.mainHeading = page.locator('h1').first();
    // Only the room-card links go to /reservation/<roomId>. The navbar "Book Now" just
    // jumps to #booking on the same page, so it must NOT be matched here.
    this.roomBookLinks = page.locator('a[href*="/reservation/"]');

    this.nameInput = page.getByTestId('ContactName');
    this.emailInput = page.getByTestId('ContactEmail');
    this.phoneInput = page.getByTestId('ContactPhone');
    this.subjectInput = page.getByTestId('ContactSubject');
    this.messageInput = page.getByTestId('ContactDescription');
    this.submitButton = page.locator('#submitContact').or(page.getByRole('button', { name: /submit/i }));
    this.successMessage = page.getByText(/thanks for getting in touch/i).first();
  }

  async open(): Promise<void> {
    await super.open('/');
  }

  // ----- navigation bar -----
  navLink(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true }).first();
  }

  async goToContactSection(): Promise<void> {
    await this.navLink('Contact').click();
  }

  async goToAdmin(): Promise<void> {
    await this.navLink('Admin').click();
  }

  async clickFirstRoomBookLink(): Promise<void> {
    await this.roomBookLinks.first().click();
  }

  // ----- contact form -----
  async fillContactForm(data: ContactFormData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.subjectInput.fill(data.subject);
    await this.messageInput.fill(data.message);
  }

  async submitContactForm(): Promise<void> {
    await this.submitButton.click();
  }

  async sendMessage(data: ContactFormData): Promise<void> {
    await this.fillContactForm(data);
    await this.submitContactForm();
  }

  /** First element on the page whose text matches the given validation message. */
  errorText(pattern: RegExp): Locator {
    return this.page.getByText(pattern).first();
  }
}
