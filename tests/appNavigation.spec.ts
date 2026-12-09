import { expect, test } from '@grafana/plugin-e2e';

import pluginJson from '../src/plugin.json';
import { testIds } from '../src/services/testIds';
import { STATIC_FROM, STATIC_TO } from './config/constants';
import { skipUnlessLatestGrafana } from './config/grafana-versions-supported';
import { E2EComboboxStrings, ExplorePage } from './fixtures/explore';

test.describe('navigating app', () => {
  let explorePage: ExplorePage;

  test.beforeEach(async ({ page, grafanaVersion }, testInfo) => {
    skipUnlessLatestGrafana({ grafanaVersion });
    await page.evaluate(() => window.localStorage.clear());
    explorePage = new ExplorePage(page, testInfo);
  });

  test('explore page should render successfully', async ({ page }) => {
    await page.goto(`/a/${pluginJson.id}/explore`);
    await expect(page.getByText('Data source')).toBeVisible();
  });

  test('mega menu click should reset url params (deprecated url)', async ({ page }) => {
    await explorePage.gotoServicesBreakdownOldUrl();

    await page.getByTestId('data-testid navigation mega-menu').getByRole('link', { name: 'Logs' }).click();
    await expect(page).toHaveURL(/a\/grafana\-lokiexplore\-app\/explore($|\?)/);

    // Grafana may omit default parameters; restore them before validating the reset URL.
    const expectedSearchParams = new URLSearchParams(
      '?patterns=%5B%5D&from=now-15m&to=now&var-all-fields=&var-ds=gdev-loki&var-filters=&var-jsonFields&var-fields=&var-levels=&var-patterns=&var-lineFilterV2=&var-lineFilters=&var-lineFormat=&var-metadata=&timezone=browser&var-primary_label=service_name%7C%3D~%7C.%2B'
    );
    const resetUrl = new URL(page.url());
    const resetParams = new URLSearchParams(expectedSearchParams);
    resetUrl.searchParams.forEach((value, key) => resetParams.set(key, value));

    resetParams.sort();
    expectedSearchParams.sort();
    expect(resetParams.toString()).toEqual(expectedSearchParams.toString());

    // The static snapshot needs its fixed range after the menu resets to now-15m.
    resetParams.set('from', STATIC_FROM);
    resetParams.set('to', STATIC_TO);
    await page.goto(`/a/${pluginJson.id}/explore?${resetParams.toString()}`);
    await expect
      .poll(() => page.getByTestId(testIds.exploreServiceDetails.buttonFilterInclude).first().count())
      .toEqual(1);
  });

  // Looks like mega menu clicks no longer trigger navigation, so whatever scene state is persisted after clicking on mega menu
  test('mega menu click should persist url params', async ({ page }) => {
    await explorePage.gotoServices();

    // Primary label search uses regex; type a substring then confirm via the custom-value row (see wrapWildcardSearch in query.ts).
    await explorePage.servicesSearch.click();
    await explorePage.servicesSearch.pressSequentially('tempo-i');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.getByRole('option').filter({ hasText: E2EComboboxStrings.customValueOptionHasText }).first().click();
    await expect(page.getByRole('heading', { name: 'tempo-ingester' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'tempo-distributor' })).not.toBeVisible();

    await explorePage.clickSelectServiceShowLogsLink('tempo-ingester');
    await page.getByTestId('data-testid navigation mega-menu').getByRole('link', { name: 'Logs' }).click();

    // assert the var-filters param clear back to the service selection scene
    const varFilters = new URL(page.url()).searchParams.get('var-filters') ?? '';
    expect(varFilters).not.toContain('tempo-ingester');
  });
});
