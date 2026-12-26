const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('dashboard renders seeded data and navigation updates the active page', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.locator('#stats')).toContainText('2');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.getByRole('heading', { name: 'Enquiries' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enquiries' })).toHaveAttribute('aria-current', 'page');
});

test('new enquiry IDs do not collide with trial IDs', async ({ page }) => {
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await page.getByRole('button', { name: 'Add enquiry' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Parent name').fill('QA Parent');
  await dialog.getByLabel('Student name').fill('QA Student');
  await dialog.getByLabel('Preferred time').fill('Tuesday after 4pm');
  await dialog.getByRole('button', { name: 'Add enquiry' }).click();
  await expect(dialog).not.toBeVisible();

  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await page.getByLabel('Trial status for Mia').selectOption('Completed');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  const newRow = page.locator('#enquiry-rows tr').filter({ hasText: 'QA Parent' });
  const sophieRow = page.locator('#enquiry-rows tr').filter({ hasText: 'Sophie' });
  await expect(newRow).toContainText('New');
  await expect(sophieRow).toContainText('Matching');
});

test('reassigning a tutor updates one trial instead of creating duplicates', async ({ page }) => {
  await page.getByRole('button', { name: 'Tutor matching' }).click();
  await page.getByLabel('Choose an enquiry to match').selectOption({ label: 'Ethan · Maths (GCSE)' });
  const oliverCard = page.locator('.item').filter({ hasText: 'Oliver Grant' });
  await oliverCard.getByRole('button', { name: 'Assign tutor' }).click();
  await oliverCard.getByRole('button', { name: 'Assign tutor' }).click();
  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await expect(page.locator('#trial-cards .item')).toHaveCount(3);
  await expect(page.locator('#trial-cards')).toContainText('Ethan');
});

test('completing then reopening a trial keeps enquiry status in sync', async ({ page }) => {
  await page.getByRole('button', { name: 'Trial lessons' }).click();
  const noahStatus = page.getByLabel('Trial status for Noah');
  await noahStatus.selectOption('Completed');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  let noahRow = page.locator('#enquiry-rows tr').filter({ hasText: 'Noah' });
  await expect(noahRow).toContainText('Enrolled');

  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await page.getByLabel('Trial status for Noah').selectOption('Confirmed');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  noahRow = page.locator('#enquiry-rows tr').filter({ hasText: 'Noah' });
  await expect(noahRow).toContainText('Trial booked');
});

test('changing enquiry resets the tutor subject filter', async ({ page }) => {
  await page.getByRole('button', { name: 'Tutor matching' }).click();
  await page.getByLabel('Filter tutors by subject').selectOption('English');
  await page.getByLabel('Choose an enquiry to match').selectOption({ label: 'Ethan · Maths (GCSE)' });
  await expect(page.getByLabel('Filter tutors by subject')).toHaveValue('all');
  await expect(page.locator('#tutor-cards')).toContainText('Oliver Grant');
});

test('whitespace-only required fields are rejected', async ({ page }) => {
  await page.getByRole('button', { name: /New enquiry/ }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Parent name').fill('   ');
  await dialog.getByLabel('Student name').fill('Valid Student');
  await dialog.getByLabel('Preferred time').fill('   ');
  await dialog.locator('form').evaluate(form => form.requestSubmit());
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Parent name')).toHaveJSProperty('validationMessage', 'Please enter a value without only spaces.');
});

test('follow-up action updates and the overview queue is dynamic', async ({ page }) => {
  await page.getByRole('button', { name: 'Follow-ups' }).click();
  const jamesCard = page.locator('.item').filter({ hasText: 'James Wilson' });
  await jamesCard.getByRole('button', { name: 'Mark contacted' }).click();
  await page.getByRole('button', { name: 'Overview' }).click();
  await expect(page.locator('#actions')).not.toContainText("James Wilson's family");
});

test('mobile layout keeps navigation controls accessible', async ({ page, isMobile }) => {
  if (!isMobile) test.skip();
  await expect(page.getByRole('button', { name: 'Overview' })).toBeVisible();
  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await expect(page.getByRole('heading', { name: 'Trial lessons' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Trial lessons' })).toHaveAttribute('aria-current', 'page');
});


test('new enquiries persist after a page refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await page.getByRole('button', { name: 'Add enquiry' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Parent name').fill('Persistent Parent');
  await dialog.getByLabel('Student name').fill('Persistent Student');
  await dialog.getByLabel('Preferred time').fill('Wednesday after 4pm');
  await dialog.getByRole('button', { name: 'Add enquiry' }).click();

  await page.reload();
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows')).toContainText('Persistent Parent');
  await expect(page.locator('#enquiry-rows')).toContainText('Persistent Student');
});

test('tutor assignment and trial status persist after refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Tutor matching' }).click();
  await page.getByLabel('Choose an enquiry to match').selectOption({ label: 'Ethan · Maths (GCSE)' });
  await page.locator('.item').filter({ hasText: 'Oliver Grant' }).getByRole('button', { name: 'Assign tutor' }).click();

  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await page.getByLabel('Trial status for Ethan').selectOption('Confirmed');
  await page.reload();

  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await expect(page.getByLabel('Trial status for Ethan')).toHaveValue('Confirmed');
  await expect(page.locator('#trial-cards')).toContainText('Oliver Grant');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows').filter({ hasText: 'Ethan' })).toContainText('Trial booked');
});

test('follow-up completion persists after refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Follow-ups' }).click();
  await page.locator('.item').filter({ hasText: 'James Wilson' }).getByRole('button', { name: 'Mark contacted' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Follow-ups' }).click();
  await expect(page.locator('#followup-cards')).not.toContainText('James Wilson');
});


test('failed localStorage writes do not show success or keep an unsaved enquiry', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await page.getByRole('button', { name: 'Add enquiry' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Parent name').fill('Unsaved Parent');
  await dialog.getByLabel('Student name').fill('Unsaved Student');
  await dialog.getByLabel('Preferred time').fill('Friday after 4pm');
  await dialog.getByRole('button', { name: 'Add enquiry' }).click();

  await expect(dialog).toBeVisible();
  await expect(page.locator('#toast')).toContainText('Could not save in this browser');
  await expect(page.locator('#toast')).not.toContainText('Sample enquiry added');
  await expect(page.locator('#enquiry-rows')).not.toContainText('Unsaved Parent');
});

test('failed localStorage writes roll back tutor assignment', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Tutor matching' }).click();
  await page.getByLabel('Choose an enquiry to match').selectOption({ label: 'Ethan · Maths (GCSE)' });
  await page.locator('.item').filter({ hasText: 'Oliver Grant' }).getByRole('button', { name: 'Assign tutor' }).click();

  await expect(page.locator('#toast')).toContainText('Could not save in this browser');
  await page.getByRole('button', { name: 'Trial lessons' }).click();
  await expect(page.locator('#trial-cards .item')).toHaveCount(2);
  await expect(page.locator('#trial-cards')).not.toContainText('Ethan');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows').filter({ hasText: 'Ethan' })).toContainText('New');
});

test('failed localStorage writes roll back trial status changes', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Trial lessons' }).click();
  const noahStatus = page.getByLabel('Trial status for Noah');
  await noahStatus.selectOption('Completed');

  await expect(page.locator('#toast')).toContainText('Could not save in this browser');
  await expect(noahStatus).toHaveValue('Confirmed');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows').filter({ hasText: 'Noah' })).toContainText('Trial booked');
});

test('failed localStorage writes roll back follow-up completion', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Follow-ups' }).click();
  await page.locator('.item').filter({ hasText: 'James Wilson' }).getByRole('button', { name: 'Mark contacted' }).click();

  await expect(page.locator('#toast')).toContainText('Could not save in this browser');
  await expect(page.locator('#followup-cards')).toContainText('James Wilson');
});


test('malformed saved records are rejected without crashing the app', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('tutorflow-demo-state-v1', JSON.stringify({
      version: 1,
      enquiries: [null],
      trials: []
    }));
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.locator('#stats')).toContainText('2');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows')).toContainText('Olivia Bennett');
});

test('adding an enquiry works when saved enquiry and trial arrays are empty', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('tutorflow-demo-state-v1', JSON.stringify({
      version: 1,
      enquiries: [],
      trials: []
    }));
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await page.getByRole('button', { name: 'Add enquiry' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Parent name').fill('Empty State Parent');
  await dialog.getByLabel('Student name').fill('Empty State Student');
  await dialog.getByLabel('Preferred time').fill('Monday after 4pm');
  await dialog.getByRole('button', { name: 'Add enquiry' }).click();

  await expect(dialog).not.toBeVisible();
  await expect(page.locator('#enquiry-rows')).toContainText('Empty State Parent');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('tutorflow-demo-state-v1')));
  expect(saved.enquiries).toHaveLength(1);
  expect(saved.enquiries[0].id).toBe(1);
});

test('unavailable localStorage reads fall back to sample data without crashing', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = function () {
      throw new DOMException('Storage unavailable', 'SecurityError');
    };
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  await expect(page.locator('#stats')).toContainText('2');
  await page.getByRole('button', { name: 'Enquiries' }).click();
  await expect(page.locator('#enquiry-rows')).toContainText('Olivia Bennett');
});
