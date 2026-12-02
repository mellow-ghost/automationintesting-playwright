import { test, expect } from '../fixtures/test-fixtures';
import { loadTestData } from '../utils/dataLoader';
import { digitsOfLength, stringOfLength } from '../utils/dataGenerator';
import { recordActual, rx } from '../utils/testHelpers';
import type { ContactFormData } from '../pages/HomePage';

interface ContactData {
  valid: ContactFormData;
  invalidEmail: string;
  errors: Record<string, string>;
  singleBlankField: { id: string; field: keyof ContactFormData; errorKey: string; title: string }[];
  bva: { id: string; field: keyof ContactFormData; length: number; expect: 'accept' | 'reject'; errorKey?: string; title: string }[];
}

const contact = loadTestData<ContactData>('contact.data.json');

test.describe('Contact form', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  // ---------------------------------------------------------------- POSITIVE
  test('TC_05_Contact_Submit_Valid | Contact form submits with valid data', async ({ homePage }) => {
    await homePage.sendMessage(contact.valid);

    await expect(homePage.successMessage).toBeVisible();
    await expect(homePage.successMessage).toContainText(contact.valid.name);

    recordActual(`Confirmation displayed: "${(await homePage.successMessage.innerText()).trim()}"`);
  });

  // ---------------------------------------------------------------- NEGATIVE
  test('TC_11_Contact_AllFieldsBlank_Invalid | Submitting an empty contact form shows validation errors', async ({ homePage }) => {
    await homePage.submitContactForm();

    for (const key of ['nameBlank', 'emailBlank', 'phoneBlank', 'subjectBlank', 'messageBlank']) {
      await expect(homePage.errorText(rx(contact.errors[key]))).toBeVisible();
    }
    await expect(homePage.successMessage).toBeHidden();

    recordActual('Form not submitted; validation errors shown for name, email, phone, subject and message');
  });

  test('TC_12_Contact_InvalidEmail_Invalid | Email without "@" is rejected', async ({ homePage }) => {
    await homePage.sendMessage({ ...contact.valid, email: contact.invalidEmail });

    await expect(homePage.errorText(rx(contact.errors.emailFormat))).toBeVisible();
    await expect(homePage.successMessage).toBeHidden();

    recordActual(`Email "${contact.invalidEmail}" rejected; error: "${(await homePage.errorText(rx(contact.errors.emailFormat)).innerText()).trim()}"`);
  });

  // Data-driven: same steps, three different blank fields
  for (const t of contact.singleBlankField) {
    test(`${t.id} | ${t.title} is rejected`, async ({ homePage }) => {
      await homePage.sendMessage({ ...contact.valid, [t.field]: '' });

      const error = homePage.errorText(rx(contact.errors[t.errorKey]));
      await expect(error).toBeVisible();
      await expect(homePage.successMessage).toBeHidden();

      recordActual(`${t.title}: form not submitted; error shown: "${(await error.innerText()).trim()}"`);
    });
  }

  // ---------------------------------------------------- BOUNDARY VALUE ANALYSIS
  for (const t of contact.bva) {
    test(`${t.id} | ${t.title} is ${t.expect === 'accept' ? 'accepted' : 'rejected'}`, async ({ homePage }) => {
      const value = t.field === 'phone' ? digitsOfLength(t.length) : stringOfLength(t.length);
      await homePage.sendMessage({ ...contact.valid, [t.field]: value });

      if (t.expect === 'accept') {
        await expect(homePage.successMessage).toBeVisible();
        recordActual(`${t.length}-character ${t.field} accepted; confirmation: "${(await homePage.successMessage.innerText()).trim()}"`);
      } else {
        const error = homePage.errorText(rx(contact.errors[t.errorKey!]));
        await expect(error).toBeVisible();
        await expect(homePage.successMessage).toBeHidden();
        recordActual(`${t.length}-character ${t.field} rejected; error: "${(await error.innerText()).trim()}"`);
      }
    });
  }
});
