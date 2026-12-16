import { LogsSortOrder } from '@grafana/data';
import { locationService } from '@grafana/runtime';
import { DataSourceVariable, SceneFlexItem, SceneFlexLayout, SceneVariableSet, VizPanel } from '@grafana/scenes';

import { plugin } from '../../module';
import { JSONLogsScene } from './JSONLogsScene';
import { LogsListScene } from './LogsListScene';
import { LogsPanelScene } from './LogsPanelScene';
import { LogsTablePanelScene } from './LogsTablePanelScene';
import { LogsTableScene } from './LogsTableScene';
import { ServiceScene } from './ServiceScene';
import { VAR_DATASOURCE } from 'services/variables';

jest.mock('../../module', () => ({ plugin: { meta: { jsonData: {} } } }));

describe('default visualization', () => {
  beforeEach(() => {
    locationService.replace('/a/grafana-lokiexplore-app/explore');
    localStorage.clear();
    plugin.meta.jsonData = {};
  });

  afterEach(() => {
    locationService.replace('/a/grafana-lokiexplore-app/explore');
  });

  it('uses Logs without a browser preference or configured default', () => {
    expect(new LogsListScene({}).state.visualizationType).toBe('logs');
  });

  it.each(['logs', 'table', 'json'] as const)('initializes the panel with the configured %s view', (type) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: type } };
    expect(new LogsListScene({}).state.visualizationType).toBe(type);
  });

  it('keeps a visualization specified in the URL ahead of the administrator default and browser preference', () => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'json');
    const scene = new LogsListScene({});
    expect(scene.state.visualizationType).toBe('json');
    scene.updateFromUrl({ visualizationType: JSON.stringify('logs') });
    expect(scene.state.visualizationType).toBe('logs');
  });

  it.each(['logs', 'table', 'json'] as const)('initializes the %s visualization directly from the URL', (type) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'json');
    const params = new URLSearchParams({ visualizationType: JSON.stringify(type) });
    locationService.replace(`/a/grafana-lokiexplore-app/explore?${params}`);
    expect(new LogsListScene({}).state.visualizationType).toBe(type);
  });

  it('falls back to the configured default when the saved browser preference is invalid', () => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'invalid');
    expect(new LogsListScene({}).state.visualizationType).toBe('table');
  });

  it.each([
    [undefined, undefined, 'inline'],
    ['inline', undefined, 'inline'],
    ['sidebar', undefined, 'sidebar'],
    [undefined, 'sidebar', 'sidebar'],
    ['inline', 'sidebar', 'sidebar'],
    ['sidebar', 'inline', 'inline'],
  ] as const)(
    'passes details mode %s with browser preference %s to the panel as %s',
    (configured, stored, expected) => {
      plugin.meta.jsonData = { visualSettings: { logs: { detailsMode: configured } } };
      if (stored) {
        localStorage.setItem('grafana.explore.logs.detailsMode', stored);
      }
      locationService.replace('/a/grafana-lokiexplore-app/explore/service/test/logs');

      const logs = new LogsPanelScene({});
      const list = new LogsListScene({
        panel: new SceneFlexLayout({ children: [new SceneFlexItem({ body: logs })] }),
      });
      const service = new ServiceScene({
        body: new SceneFlexLayout({ children: [new SceneFlexItem({ body: list })] }),
      });
      service.setState({
        $variables: new SceneVariableSet({
          variables: [new DataSourceVariable({ name: VAR_DATASOURCE, pluginId: 'loki', value: 'loki' })],
        }),
      });

      logs.onActivate();

      expect(logs.state.body?.state.options.detailsMode).toBe(expected);
    }
  );

  it('uses configured line wrapping and formatting without saving browser preferences', () => {
    plugin.meta.jsonData = { visualSettings: { logs: { wrapLogMessage: true, prettifyLogMessage: true } } };
    expect(new LogsPanelScene({}).state).toMatchObject({ wrapLogMessage: true, prettifyLogMessage: true });
    expect(localStorage.length).toBe(0);
  });

  it('keeps saved false wrapping and formatting preferences ahead of the configured defaults', () => {
    plugin.meta.jsonData = { visualSettings: { logs: { wrapLogMessage: true, prettifyLogMessage: true } } };
    localStorage.setItem('grafana.explore.logs.wrapLogMessage', 'false');
    localStorage.setItem('grafana.explore.logs.prettifyLogMessage', 'false');
    expect(new LogsPanelScene({}).state).toMatchObject({ wrapLogMessage: false, prettifyLogMessage: false });
  });

  it('ignores URL wrapping and formatting in favor of configured defaults', () => {
    plugin.meta.jsonData = { visualSettings: { logs: { wrapLogMessage: true, prettifyLogMessage: true } } };
    const panel = new LogsPanelScene({});
    panel.updateFromUrl({ wrapLogMessage: 'false', prettifyLogMessage: 'false' });
    expect(panel.state).toMatchObject({ wrapLogMessage: true, prettifyLogMessage: true });
    expect(panel.getUrlState()).not.toHaveProperty('wrapLogMessage');
    expect(panel.getUrlState()).not.toHaveProperty('prettifyLogMessage');
  });

  it('ignores URL wrapping and formatting in favor of saved browser preferences', () => {
    plugin.meta.jsonData = { visualSettings: { logs: { wrapLogMessage: true, prettifyLogMessage: true } } };
    localStorage.setItem('grafana.explore.logs.wrapLogMessage', 'false');
    localStorage.setItem('grafana.explore.logs.prettifyLogMessage', 'false');
    const panel = new LogsPanelScene({});
    panel.updateFromUrl({ wrapLogMessage: 'true', prettifyLogMessage: 'true' });
    expect(panel.state).toMatchObject({ wrapLogMessage: false, prettifyLogMessage: false });
  });

  it('uses built-in wrapping defaults when legacy URL options are present', () => {
    const logs = new LogsPanelScene({});
    logs.updateFromUrl({ wrapLogMessage: 'true', prettifyLogMessage: 'true' });
    expect(logs.state).toMatchObject({ wrapLogMessage: false, prettifyLogMessage: false });

    const json = new JSONLogsScene({});
    json.updateFromUrl({ wrapLogMessage: 'false' });
    expect(json.state.wrapLogMessage).toBe(true);
  });

  it.each([LogsSortOrder.Ascending, LogsSortOrder.Descending])(
    'applies the configured %s sort order to every visualization',
    (sortOrder) => {
      plugin.meta.jsonData = { visualSettings: { sortOrder } };
      expect(new LogsPanelScene({}).state.sortOrder).toBe(sortOrder);
      expect(new LogsTablePanelScene({}).state.sortOrder).toBe(sortOrder);
      expect(new LogsTableScene({}).state.sortOrder).toBe(sortOrder);
      expect(new JSONLogsScene({}).state.sortOrder).toBe(sortOrder);
      expect(localStorage.length).toBe(0);
    }
  );

  it('preserves the saved sort order across all visualizations', () => {
    plugin.meta.jsonData = { visualSettings: { sortOrder: LogsSortOrder.Ascending } };
    localStorage.setItem('grafana.explore.logs.sortOrder', LogsSortOrder.Descending);
    expect(new LogsPanelScene({}).state.sortOrder).toBe(LogsSortOrder.Descending);
    expect(new LogsTablePanelScene({}).state.sortOrder).toBe(LogsSortOrder.Descending);
    expect(new LogsTableScene({}).state.sortOrder).toBe(LogsSortOrder.Descending);
    expect(new JSONLogsScene({}).state.sortOrder).toBe(LogsSortOrder.Descending);
  });

  it('applies the configured sort order to the legacy Table without saving a browser preference', () => {
    plugin.meta.jsonData = { visualSettings: { sortOrder: LogsSortOrder.Ascending } };
    expect(new LogsTableScene({}).state.sortOrder).toBe(LogsSortOrder.Ascending);
    expect(localStorage.length).toBe(0);
  });

  it('keeps the URL sort order ahead of the configured legacy Table default', () => {
    plugin.meta.jsonData = { visualSettings: { sortOrder: LogsSortOrder.Ascending } };
    const panel = new LogsTableScene({});
    expect(panel.state.sortOrder).toBe(LogsSortOrder.Ascending);
    panel.updateFromUrl({ sortOrder: JSON.stringify(LogsSortOrder.Descending) });
    expect(panel.state.sortOrder).toBe(LogsSortOrder.Descending);
  });

  it('synchronizes the Table panel with URL sort changes without replacing the browser preference', () => {
    localStorage.setItem('grafana.explore.logs.sortOrder', LogsSortOrder.Descending);
    const panel = new VizPanel({ pluginId: 'logstable', options: { sortOrder: LogsSortOrder.Descending } });
    const scene = new LogsTablePanelScene({ panel });

    scene.updateFromUrl({ sortOrder: JSON.stringify(LogsSortOrder.Ascending) });
    expect(scene.state.sortOrder).toBe(LogsSortOrder.Ascending);
    expect(panel.state.options.sortOrder).toBe(LogsSortOrder.Ascending);
    expect(localStorage.getItem('grafana.explore.logs.sortOrder')).toBe(LogsSortOrder.Descending);

    scene.updateFromUrl({ sortOrder: JSON.stringify(LogsSortOrder.Descending) });
    expect(scene.state.sortOrder).toBe(LogsSortOrder.Descending);
    expect(panel.state.options.sortOrder).toBe(LogsSortOrder.Descending);
  });

  it('applies JSON wrapping and highlighting defaults without saving browser preferences', () => {
    plugin.meta.jsonData = { visualSettings: { json: { wrapLogMessage: false, syntaxHighlighting: true } } };
    expect(new JSONLogsScene({}).state).toMatchObject({ wrapLogMessage: false, hasHighlight: true });
    expect(localStorage.length).toBe(0);
  });

  it('preserves explicitly disabled JSON highlighting and enabled wrapping preferences', () => {
    plugin.meta.jsonData = { visualSettings: { json: { wrapLogMessage: false, syntaxHighlighting: true } } };
    localStorage.setItem('grafana.explore.logs.wrapLogMessage', 'true');
    localStorage.setItem('grafana-lokiexplore-app.jsonViz.highlight', '');
    expect(new JSONLogsScene({}).state).toMatchObject({ wrapLogMessage: true, hasHighlight: false });
  });

  it('ignores URL wrapping for JSON while applying its sort order', () => {
    plugin.meta.jsonData = {
      visualSettings: { sortOrder: LogsSortOrder.Ascending, json: { wrapLogMessage: true } },
    };
    const panel = new JSONLogsScene({});
    panel.updateFromUrl({ wrapLogMessage: 'false', sortOrder: JSON.stringify(LogsSortOrder.Descending) });
    expect(panel.state).toMatchObject({ wrapLogMessage: true, sortOrder: LogsSortOrder.Descending });
    expect(panel.getUrlState()).not.toHaveProperty('wrapLogMessage');
  });

  it('keeps saved JSON wrapping ahead of the organization default and legacy URL options', () => {
    plugin.meta.jsonData = { visualSettings: { json: { wrapLogMessage: false } } };
    localStorage.setItem('grafana.explore.logs.wrapLogMessage', 'true');
    const panel = new JSONLogsScene({});
    panel.updateFromUrl({ wrapLogMessage: 'false' });
    expect(panel.state.wrapLogMessage).toBe(true);
  });
});
