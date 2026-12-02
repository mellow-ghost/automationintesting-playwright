import { test, expect } from '../fixtures/test-fixtures';
import { loadTestData } from '../utils/dataLoader';
import { isoDateFromToday, randomInt } from '../utils/dataGenerator';
import { recordActual } from '../utils/testHelpers';
import type { GuestDetails } from '../pages/ReservationPage';

const booking = loadTestData<{
  validGuest: GuestDetails;
  shortPhoneGuest: GuestDetails;
  emptyGuest: GuestDetails;
  stayLengthNights: number;
  minDaysAhead: number;
  maxDaysAhead: number;
}>('booking.data.json');

test.describe('Room reservation - opening the screen', () => {
  test('TC_06_Booking_OpenReservation_Valid | "Book now" opens the reservation screen for the room', async ({ page, homePage, reservationPage }) => {
    await homePage.open();
    await homePage.clickFirstRoomBookLink();

    await expect(page).toHaveURL(/reservation/i);
    await expect(reservationPage.reserveButtons.first()).toBeVisible();

    recordActual(`Reservation screen opened at ${new URL(page.url()).pathname}; "Reserve Now" button displayed`);
  });
});

test.describe('Room reservation - guest form', () => {
  test.beforeEach(async ({ page, homePage, reservationPage }) => {
    await homePage.open();
    await homePage.clickFirstRoomBookLink();
    await expect(page).toHaveURL(/reservation/i);

    // Random future dates so the test does not clash with other people's bookings on the shared demo
    const start = randomInt(booking.minDaysAhead, booking.maxDaysAhead);
    await reservationPage.useDates(isoDateFromToday(start), isoDateFromToday(start + booking.stayLengthNights));
  });

  // ---------------------------------------------------------------- POSITIVE
  test('TC_10_Booking_Reserve_Valid | Room is reserved with valid guest details', async ({ reservationPage }) => {
    await reservationPage.openGuestForm();
    await reservationPage.fillGuestDetails(booking.validGuest);
    await reservationPage.submitReservation();

    await expect(reservationPage.confirmation).toBeVisible();

    recordActual(`Confirmation displayed: "${(await reservationPage.confirmation.innerText()).trim()}"`);
  });

  // ---------------------------------------------------------------- NEGATIVE
  test('TC_19_Booking_EmptyForm_Invalid | Reservation with empty guest details is rejected', async ({ reservationPage }) => {
    await reservationPage.openGuestForm();
    await reservationPage.submitReservation();

    await expect(reservationPage.errorMessages).toBeVisible();
    await expect(reservationPage.confirmation).toBeHidden();

    recordActual(`No booking made; error displayed: "${(await reservationPage.errorMessages.innerText()).trim().slice(0, 150)}"`);
  });

  test('TC_20_Booking_ShortPhone_Invalid | Reservation with a too-short phone number is rejected', async ({ reservationPage }) => {
    await reservationPage.openGuestForm();
    await reservationPage.fillGuestDetails(booking.shortPhoneGuest);
    await reservationPage.submitReservation();

    await expect(reservationPage.errorMessages).toBeVisible();
    await expect(reservationPage.confirmation).toBeHidden();

    recordActual(`No booking made; error displayed: "${(await reservationPage.errorMessages.innerText()).trim().slice(0, 150)}"`);
  });
});
