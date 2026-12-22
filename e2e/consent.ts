import { expect, type Page } from '@playwright/test';

export async function declineMarketing(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Escolha de cookies' });
  await dialog.getByRole('button', { name: 'Recusar' }).click();
  await expect(dialog).toBeHidden();
}
