import { expect, test } from '@grafana/plugin-e2e';
import { Page } from '@playwright/test';

import { testIds } from '../src/services/testIds';
import { DEFAULT_STATIC_URL_SEARCH_PARAMS } from './config/constants';
import { skipUnlessLatestGrafana } from './config/grafana-versions-supported';

async function openCodeEditor(page: Page) {
  const url = new URL(page.url());
  url.pathname += '/service/tempo-ingester/logs';
  url.searchParams.set('var-filters', 'service_name|=|tempo-ingester');
  await page.goto(url.toString());
  await page.getByTestId(testIds.queryCode.toggle).click();
}

async function replaceCodeQuery(page: Page, query: string) {
  await page.evaluate((text) => navigator.clipboard.writeText(text), query);
  await page.getByTestId(testIds.queryCode.editor).getByRole('textbox', { name: 'LogQL query' }).focus();
  // Desktop Chrome emulates Windows, so Monaco uses Control even on macOS hosts.
  await page.keyboard.press('Control+A');
  await page.keyboard.press('ControlOrMeta+V');
}

test.describe('query code mode', () => {
  test.beforeEach(async ({ page, grafanaVersion }, testInfo) => {
    skipUnlessLatestGrafana({ grafanaVersion });
    const baseURL = testInfo.project.use.baseURL;
    if (typeof baseURL !== 'string') {
      throw new Error('A Grafana base URL is required');
    }
    await page.goto(
      `${baseURL.replace(/\/$/, '')}/a/grafana-lokiexplore-app/explore?${DEFAULT_STATIC_URL_SEARCH_PARAMS}`
    );
    await expect(page.getByTestId(testIds.variables.serviceName.label)).toBeVisible();
  });

  test('hides inline Code mode on label selection even when requested in the URL', async ({ page }) => {
    const url = new URL(page.url());
    url.searchParams.set('queryCode', 'code');
    await page.goto(url.toString());
    await expect(page.getByTestId(testIds.variables.serviceName.label)).toBeVisible();
    await expect(page.getByTestId(testIds.queryCode.toggle)).toHaveCount(0);
    await expect(page.getByTestId(testIds.queryCode.editor)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Paste.*query/ })).toHaveCount(0);
  });

  test('keeps Code edits as a draft until Shift+Enter applies them', async ({ page }) => {
    await openCodeEditor(page);
    await expect.poll(() => new URL(page.url()).searchParams.get('queryCode')).toBe('code');
    const editor = page.getByTestId(testIds.queryCode.editor);
    const input = editor.getByRole('textbox', { name: 'LogQL query' });
    await replaceCodeQuery(page, '{service_name="tempo-ingester"} |= "error"');
    expect(new URL(page.url()).searchParams.getAll('var-lineFilters').join()).not.toContain('error');
    await page.getByTestId(testIds.queryCode.toggle).click();
    await expect(editor).not.toBeVisible();
    await expect(page.getByTestId(testIds.queryCode.toggle)).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId(testIds.queryCode.toggle).click();
    await expect(editor).toContainText('error');
    await expect(page.getByTestId(testIds.queryCode.toggle)).toHaveAttribute('aria-pressed', 'true');
    await input.focus();
    await page.keyboard.press('Shift+Enter');
    await expect(page).toHaveURL(/\/service\/tempo-ingester\/logs/);
    await expect.poll(() => new URL(page.url()).searchParams.getAll('var-lineFilters').join()).toContain('error');
    await expect(page.getByTestId(testIds.queryCode.run)).toBeEnabled();
    await page.goBack();
    await expect.poll(() => new URL(page.url()).searchParams.getAll('var-lineFilters').join()).not.toContain('error');
  });

  test('keeps the filter controls above the Code editor', async ({ page }) => {
    await openCodeEditor(page);
    const labels = page.getByTestId(testIds.variables.serviceName.label);
    await expect(labels).toBeVisible();
    const editor = page.getByTestId(testIds.queryCode.editor);
    const labelsBox = await labels.boundingBox();
    const editorBox = await editor.boundingBox();
    expect(labelsBox).not.toBeNull();
    expect(editorBox).not.toBeNull();
    if (labelsBox && editorBox) {
      expect(labelsBox.y + labelsBox.height).toBeLessThanOrEqual(editorBox.y);
    }
  });

  test('previews the data source query before running it', async ({ page }) => {
    await openCodeEditor(page);
    await replaceCodeQuery(page, '{service_name="tempo-distributor"} |= "error"');
    await page.getByTestId(testIds.queryCode.previewToggle).click();
    const preview = page.getByTestId(testIds.queryCode.preview);
    await expect(preview).toBeVisible();
    const query = JSON.parse((await preview.textContent()) ?? '{}');
    expect(query).toMatchObject({
      refId: 'logsPanelQuery',
      datasource: { type: 'loki', uid: 'gdev-loki' },
      queryType: 'range',
      direction: 'backward',
      maxLines: 1000,
    });
    expect(query.expr).toContain('service_name="tempo-distributor"');
    expect(query.expr).toContain('|= "error"');
    expect(new URL(page.url()).pathname).toMatch(/\/service\/tempo-ingester\/logs$/);
  });

  test('pastes directly into Code mode without applying it until Run query', async ({ page }) => {
    await openCodeEditor(page);
    await replaceCodeQuery(page, '{service_name=~"tempo-distributor|tempo-ingester"} |= "error"');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(new URL(page.url()).searchParams.getAll('var-filters').join()).not.toContain('tempo-distributor');
    await page.getByTestId(testIds.queryCode.run).click();
    await expect
      .poll(() => new URL(page.url()).searchParams.getAll('var-filters').join())
      .toContain('tempo-distributor');
    expect(JSON.parse((await page.getByTestId(testIds.queryCode.preview).textContent()) ?? '{}').expr).toContain(
      'service_name=~"tempo-distributor|tempo-ingester"'
    );
    expect(new URL(page.url()).searchParams.get('from')).toBe(DEFAULT_STATIC_URL_SEARCH_PARAMS.get('from'));
  });

  test('offers Explore for unsupported code and preserves the query text', async ({ page }) => {
    await openCodeEditor(page);
    const editor = page.getByTestId(testIds.queryCode.editor);
    const query = '{service_name="tempo-distributor"} | line_format "two  spaces"';
    await replaceCodeQuery(page, query);
    await expect(editor.getByTestId(testIds.queryCode.run)).toBeDisabled();
    const href = await editor.getByTestId(testIds.queryCode.explore).getAttribute('href');
    const panes = new URL(href ?? '', page.url()).searchParams.get('panes');
    expect(JSON.parse(panes ?? '{}')).toMatchObject({ logs: { queries: [{ expr: query }] } });
  });

  test('clears removed filters when applying again on the same Logs route', async ({ page }) => {
    await openCodeEditor(page);
    const input = page.getByTestId(testIds.queryCode.editor).getByRole('textbox', { name: 'LogQL query' });
    await replaceCodeQuery(page, '{service_name="tempo-distributor"} |= "error"');
    await page.getByTestId(testIds.queryCode.run).click();
    await expect(page).toHaveURL(/\/service\/tempo-distributor\/logs/);
    await expect(page.getByTestId(testIds.queryCode.run)).toBeEnabled();
    await page.evaluate(() => navigator.clipboard.writeText('{service_name="tempo-distributor"}'));
    await input.focus();
    // Desktop Chrome emulates Windows, so Monaco uses Control even on macOS hosts.
    await page.keyboard.press('Control+A');
    await page.keyboard.press('ControlOrMeta+V');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.getByTestId(testIds.queryCode.run).click();
    await expect.poll(() => new URL(page.url()).searchParams.getAll('var-lineFilters').join()).toBe('');
    expect(JSON.parse((await page.getByTestId(testIds.queryCode.preview).textContent()) ?? '{}').expr).not.toContain(
      '|= "error"'
    );
  });

  test('does not open a query editor for a page-level paste', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Paste.*query/ })).toHaveCount(0);
    const url = page.url();
    await page.evaluate(() => navigator.clipboard.writeText('{service_name="tempo-distributor"}'));
    await page.keyboard.press('ControlOrMeta+V');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByTestId(testIds.queryCode.editor)).toHaveCount(0);
    expect(page.url()).toBe(url);
  });

  for (const { kind, clause } of [
    { kind: 'metadata', clause: '| pod="tempo-distributor-0idhk"' },
    {
      kind: 'parsed field',
      clause: '| json | logfmt | drop __error__, __error_details__ | pod="tempo-distributor-0idhk"',
    },
  ]) {
    test(`keeps level, ${kind}, and line-filter controls in sync with the applied query`, async ({ page }) => {
      await openCodeEditor(page);
      const base = '{service_name="tempo-ingester"}';
      await replaceCodeQuery(page, `${base} | detected_level="error" |= "startup" ${clause}`);
      await page.getByTestId(testIds.queryCode.run).click();
      const levels = page.getByTestId(testIds.variables.levels.inputWrap);
      const filters = page.getByTestId(testIds.header.filters);
      await expect(levels).toContainText('error');
      await expect(filters.getByText('pod = tempo-distributor-0idhk', { exact: true })).toBeVisible();
      await expect(page.getByTestId(testIds.variables.lineFilters.row('0')).getByRole('textbox')).toHaveValue(
        'startup'
      );

      await replaceCodeQuery(page, `${base} |= "startup" ${clause}`);
      await expect(levels).toContainText('error');
      await page.getByTestId(testIds.queryCode.run).click();
      await expect(levels).not.toContainText('error');
      await expect(filters.getByText('pod = tempo-distributor-0idhk', { exact: true })).toBeVisible();

      await replaceCodeQuery(page, `${base} |= "startup"`);
      await expect(filters.getByText('pod = tempo-distributor-0idhk', { exact: true })).toBeVisible();
      await page.getByTestId(testIds.queryCode.run).click();
      await expect(filters.getByText('pod = tempo-distributor-0idhk', { exact: true })).toHaveCount(0);
      await expect(page.getByTestId(testIds.variables.lineFilters.row('0')).getByRole('textbox')).toHaveValue(
        'startup'
      );

      await replaceCodeQuery(page, base);
      await page.getByTestId(testIds.queryCode.run).click();
      await expect(page.getByTestId(testIds.variables.lineFilters.row('0')).getByRole('textbox')).toHaveValue('');
      for (const key of ['var-levels', 'var-fields', 'var-metadata', 'var-lineFilters']) {
        await expect.poll(() => new URL(page.url()).searchParams.getAll(key).join()).toBe('');
      }
    });
  }
});
