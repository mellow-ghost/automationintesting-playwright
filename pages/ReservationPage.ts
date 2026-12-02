import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface GuestDetails {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

/** Room reservation screen reached from a room's "Book now" link (/reservation/<roomId>). */
export class ReservationPage extends BasePage {
  readonly reserveButtons: Locator;
  readonly firstnameInput: Locator;
  readonly lastnameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly confirmation: Locator;
  readonly errorMessages: Locator;

  constructor(page: Page) {
    super(page);

    this.reserveButtons = page.getByRole('button', { name: /reserve now|book/i });
    this.firstnameInput = page.locator('input[name="firstname"]').or(page.getByPlaceholder(/first ?name/i)).first();
    this.lastnameInput = page.locator('input[name="lastname"]').or(page.getByPlaceholder(/last ?name/i)).first();
    this.emailInput = page.locator('input[name="email"]').or(page.getByPlaceholder(/^email/i)).first();
    this.phoneInput = page.locator('input[name="phone"]').or(page.getByPlaceholder(/^phone/i)).first();

    this.confirmation = page.getByText(/booking confirmed/i).first();
    this.errorMessages = page
      .locator('.alert-danger, [role="alert"]')
      .or(page.getByText(/not be (blank|empty|null)|must not be|may not be|well-formed|size must be|must be between/i))
      .first();
  }

  /** Re-opens the current room with specific dates (keeps the room id from the URL). */
  async useDates(checkin: string, checkout: string): Promise<void> {
    const url = new URL(this.page.url());
    url.searchParams.set('checkin', checkin);
    url.searchParams.set('checkout', checkout);
    await this.page.goto(url.toString());
    await this.dismissBannerIfPresent();
  }

  /** Clicks the first "Reserve Now" button to reveal the guest form (if it is not open yet). */
  async openGuestForm(): Promise<void> {
    if (!(await this.firstnameInput.isVisible())) {
      await this.reserveButtons.first().click();
    }
  }

  async fillGuestDetails(guest: GuestDetails): Promise<void> {
    await this.firstnameInput.fill(guest.firstname);
    await this.lastnameInput.fill(guest.lastname);
    await this.emailInput.fill(guest.email);
    await this.phoneInput.fill(guest.phone);
  }

  /** The submit button is the last "Reserve Now" button once the form is open. */
  async submitReservation(): Promise<void> {
    await this.reserveButtons.last().click();
  }
}
