import { expect, test } from '@grafana/plugin-e2e';

import { testIds } from '../../src/services/testIds';
import { skipUnlessLatestGrafana } from '../config/grafana-versions-supported';
import { ExplorePage } from '../fixtures/explore';

// nginx-json has numeric fields, so the Max and Min views are available
const serviceName = 'nginx-json';

test.describe('Logs volume view', () => {
  let explorePage: ExplorePage;

  test.beforeEach(async ({ page, grafanaVersion }, testInfo) => {
    skipUnlessLatestGrafana({ grafanaVersion });
    explorePage = new ExplorePage(page, testInfo);
    await explorePage.setExtraTallViewportSize();
    // Not clearLocalStorage(), which stores 'false' for the collapsed option, and any stored string reads as collapsed
    await page.evaluate(() => window.localStorage.clear());
    explorePage.captureConsoleLogs();
    await explorePage.gotoServicesBreakdownOldUrl(serviceName);
  });

  test.afterEach(async () => {
    await explorePage.unroute();
    explorePage.echoConsoleLogsOnRetry();
  });

  test('should remember the selected view and the collapsed state', async ({ page }) => {
    const volumePanel = page.getByTestId(/data-testid Panel header Log volume/);
    const extremesPanel = page.getByTestId(/data-testid Panel header (Max|Min) of /);
    const extremesTitle = (aggregation: 'Max' | 'Min') => page.getByText(new RegExp(`^${aggregation} of `));
    // The volume stays mounted but hidden while another view is shown, so only look at the visible switch.
    const viewSwitch = page.getByTestId(testIds.logsVolume.viewSwitch).filter({ visible: true });
    const viewRadio = (name: 'Volume' | 'Max' | 'Min') => viewSwitch.getByRole('radio', { exact: true, name });
    const selectView = async (name: 'Volume' | 'Max' | 'Min') => {
      await viewRadio(name).click();
      // The option descriptions are tooltips, which can stay open and intercept later clicks.
      await explorePage.dismissTooltips();
      await page.mouse.move(0, 0);
    };

    await test.step('defaults to the logs volume', async () => {
      await expect(volumePanel).toBeVisible();
      await expect(extremesPanel).toHaveCount(0);
      await expect(viewSwitch).toBeVisible();
      await expect(viewRadio('Volume')).toBeChecked();
    });

    await test.step('switches to the max of a numeric field', async () => {
      await selectView('Max');
      await expect(extremesTitle('Max')).toBeVisible();
      await expect(volumePanel).not.toBeVisible();
      await expect(page.getByTestId(testIds.logsVolume.fieldSelect)).toBeVisible();
      await expect(viewRadio('Max')).toBeChecked();
    });

    await test.step('switches to the min of a numeric field', async () => {
      await selectView('Min');
      await expect(extremesTitle('Min')).toBeVisible();
      await expect(extremesTitle('Max')).toHaveCount(0);
      await expect(viewRadio('Min')).toBeChecked();
    });

    await test.step('keeps the selection after visiting another tab', async () => {
      await explorePage.goToFieldsTab();
      await explorePage.goToLogsTab();
      await expect(extremesTitle('Min')).toBeVisible();
      await expect(volumePanel).not.toBeVisible();
      await expect(viewRadio('Min')).toBeChecked();
    });

    await test.step('collapses the panel', async () => {
      const content = page.getByTestId(/data-testid Panel header Min of /).getByTestId('data-testid panel content');
      await expect(content).toBeVisible();
      await extremesTitle('Min').click();
      await expect(extremesPanel).toBeVisible();
      await expect(content).not.toBeVisible();
      // The controls are hidden while collapsed
      await expect(page.getByTestId(testIds.logsVolume.fieldSelect)).not.toBeVisible();
    });

    await test.step('respects the selection and collapsed state after leaving and returning', async () => {
      await explorePage.gotoServices();
      await expect(explorePage.servicesSearch).toBeVisible();
      await explorePage.gotoServicesBreakdownOldUrl(serviceName);

      await expect(extremesTitle('Min')).toBeVisible();
      await expect(volumePanel).not.toBeVisible();
      await expect(
        page.getByTestId(/data-testid Panel header Min of /).getByTestId('data-testid panel content')
      ).not.toBeVisible();
    });

    await test.step('expands the panel again', async () => {
      await extremesTitle('Min').click();
      await expect(
        page.getByTestId(/data-testid Panel header Min of /).getByTestId('data-testid panel content')
      ).toBeVisible();
      await expect(viewRadio('Min')).toBeChecked();
    });

    await test.step('resets to the logs volume', async () => {
      await selectView('Volume');
      await expect(volumePanel).toBeVisible();
      await expect(volumePanel.getByTestId('data-testid panel content')).toBeVisible();
      await expect(extremesPanel).toHaveCount(0);
      await expect(viewRadio('Volume')).toBeChecked();

      // Reloading while queries are in flight can make the logs query fail, which collapses the volume
      await explorePage.assertPanelsNotLoading();

      // The default is not remembered, so the volume is also what comes back after a reload
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(volumePanel).toBeVisible();
      await expect(extremesPanel).toHaveCount(0);
      await expect(viewRadio('Volume')).toBeChecked();
    });
  });
});
