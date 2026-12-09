import { test, expect } from '@playwright/test';

test.describe('Listing patients', () => {
  test('should show patient table headers', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Gender' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Occupation' })).toBeVisible();
  });

  test('should list seed patients', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'John McClane' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Martin Riggs' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Hans Gruber' })).toBeVisible();
  });
});

test.describe('Adding a patient', () => {
  test('should add a new patient to the list', async ({ page }) => {
    const patientName = `E2E Patient ${Date.now()}`;

    await page.goto('/');
    await page.getByRole('button', { name: 'Add New Patient' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByLabel('Name').fill(patientName);
    await dialog.getByLabel('Social security number').fill('010190-9999');
    await dialog.getByLabel('Date of birth').fill('1990-01-01');
    await dialog.getByLabel('Occupation').fill('Test Engineer');

    await dialog.getByRole('button', { name: 'Add' }).click();

    await expect(page.getByRole('link', { name: patientName })).toBeVisible();
  });
});

test.describe('Showing patient information', () => {
  test('should navigate to the patient detail page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();

    await expect(page).toHaveURL(/\/patients\/.+/);
    await expect(page.getByRole('heading', { name: 'John McClane' })).toBeVisible();
    await expect(page.getByText('090786-122X')).toBeVisible();
    await expect(page.getByText('New york city cop')).toBeVisible();
  });

  test('should show the patient existing hospital entry', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();

    await expect(
      page.getByText('Admitted for observation after an accident.')
    ).toBeVisible();
  });
});

test.describe('Adding patient entries', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'John McClane' }).click();
    await expect(page.getByRole('heading', { name: 'John McClane' })).toBeVisible();
  });

  test('should add a HealthCheck entry', async ({ page }) => {
    const description = `E2E HealthCheck ${Date.now()}`;

    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2025-05-15');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. E2E');

    await page.getByRole('combobox', { name: 'Health check rating' }).click();
    await page.getByRole('option', { name: 'Low risk (1)' }).click();

    await page.getByRole('button', { name: 'Add entry' }).click();

    await expect(page.getByText(description)).toBeVisible();
  });

  test('should add a Hospital entry', async ({ page }) => {
    const description = `E2E Hospital ${Date.now()}`;

    await page.getByRole('combobox', { name: 'Entry type' }).click();
    await page.getByRole('option', { name: 'Hospital' }).click();

    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2025-05-15');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. E2E');
    await page.getByLabel('Discharge date').fill('2025-05-17');
    await page.getByLabel('Discharge criteria').fill('Patient recovered.');

    await page.getByRole('button', { name: 'Add entry' }).click();

    await expect(page.getByText(description)).toBeVisible();
    await expect(page.getByText('Patient recovered.').first()).toBeVisible();
  });

  test('should add an OccupationalHealthcare entry', async ({ page }) => {
    const description = `E2E Occupational ${Date.now()}`;

    await page.getByRole('combobox', { name: 'Entry type' }).click();
    await page.getByRole('option', { name: 'OccupationalHealthcare' }).click();

    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2025-05-15');
    await page.getByLabel('Description').fill(description);
    await page.getByLabel('Specialist').fill('Dr. E2E');
    await page.getByLabel('Employer name').fill('E2E Test Company');

    await page.getByRole('button', { name: 'Add entry' }).click();

    await expect(page.getByText(description)).toBeVisible();
    await expect(page.getByText('E2E Test Company').first()).toBeVisible();
  });
});
