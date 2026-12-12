import { locationService } from '@grafana/runtime';
import { DataSourceVariable, sceneGraph, SceneTimeRange } from '@grafana/scenes';
import { LogsSortOrder } from '@grafana/schema';

import { QueryCodeScene } from './QueryCodeScene';
import { reportAppInteraction, USER_EVENTS_ACTIONS, USER_EVENTS_PAGES } from 'services/analytics';
import { setMaxLines } from 'services/store';
import { getDataSourceName, getDataSourceVariable } from 'services/variableGetters';

jest.mock('services/variableGetters', () => ({
  ...jest.requireActual('services/variableGetters'),
  getDataSourceName: jest.fn(),
  getDataSourceVariable: jest.fn(),
}));

jest.mock('services/analytics', () => ({
  ...jest.requireActual('services/analytics'),
  reportAppInteraction: jest.fn(),
}));

describe('query code drafts', () => {
  let applied: string;
  let datasource: DataSourceVariable;

  beforeEach(() => {
    jest.mocked(reportAppInteraction).mockClear();
    localStorage.clear();
    applied = '{service_name="checkout"}';
    datasource = new DataSourceVariable({ name: 'ds', value: 'loki', text: 'Loki' });
    jest.mocked(getDataSourceVariable).mockReturnValue(datasource);
    jest.mocked(getDataSourceName).mockReturnValue('loki');
    jest.spyOn(sceneGraph, 'interpolate').mockImplementation(() => applied);
    jest.spyOn(sceneGraph, 'getTimeRange').mockReturnValue(new SceneTimeRange({ from: 'now-1h', to: 'now' }));
  });

  afterEach(() => jest.restoreAllMocks());

  it.each([false, true])('only provides the editor outside embedded views (embedded=%s)', (embedded) => {
    const { IndexScene } = jest.requireActual<typeof import('./IndexScene')>('./IndexScene');
    const index = new IndexScene({ datasourceUid: 'loki', embedded });
    expect(index.state.body?.state.queryCode).toEqual(embedded ? undefined : expect.any(QueryCodeScene));
  });

  it.each([
    { initialMode: 'builder', expectedMode: 'code', enabled: true },
    { initialMode: 'code', expectedMode: 'builder', enabled: false },
  ] as const)('reports editor enabled=$enabled when toggled', ({ initialMode, expectedMode, enabled }) => {
    const model = new QueryCodeScene();
    model.setMode(initialMode);
    model.toggleMode();
    expect(model.state.mode).toBe(expectedMode);
    expect(reportAppInteraction).toHaveBeenCalledTimes(1);
    expect(reportAppInteraction).toHaveBeenCalledWith(
      USER_EVENTS_PAGES.service_details,
      USER_EVENTS_ACTIONS.service_details.query_code_toggled,
      { enabled }
    );
  });

  it('restores the mode from the URL without recording a button click', () => {
    const model = new QueryCodeScene();
    model.updateFromUrl({ queryCode: 'code' });
    expect(model.state.mode).toBe('code');
    expect(model.getUrlState()).toEqual({ queryCode: 'code' });
    model.updateFromUrl({ queryCode: undefined });
    expect(model.getUrlState()).toEqual({ queryCode: null });
    expect(reportAppInteraction).not.toHaveBeenCalled();
  });

  it('previews the selected data source and log options without applying the draft', () => {
    const navigate = jest.spyOn(locationService, 'push');
    const location = locationService.getLocation();
    jest.spyOn(locationService, 'getLocation').mockReturnValue({
      ...location,
      pathname: '/a/grafana-lokiexplore-app/explore/service/checkout/logs',
      search: `?${new URLSearchParams({ sortOrder: JSON.stringify(LogsSortOrder.Ascending) })}`,
    });
    const model = new QueryCodeScene();
    setMaxLines(model, 200);
    model.synchronize();
    model.setDraft('{service_name="checkout"} |= "two  spaces"');
    expect(model.queryPreview).toMatchObject({
      refId: 'logsPanelQuery',
      expr: expect.stringContaining('|= "two  spaces"'),
      datasource: { type: 'loki', uid: 'loki' },
      queryType: 'range',
      direction: 'forward',
      maxLines: 200,
    });
    expect(navigate).not.toHaveBeenCalled();
    expect(model.dirty).toBe(true);
  });

  it('does not preview queries that cannot run in Drilldown', () => {
    const model = new QueryCodeScene();
    model.synchronize();
    model.setDraft('{service_name="checkout"} | line_format "custom"');
    expect(model.queryPreview).toBeUndefined();
  });

  it('preserves unapplied edits when closing and reopening the code editor', () => {
    const navigate = jest.spyOn(locationService, 'push');
    const model = new QueryCodeScene();
    model.setDraft('{service_name="checkout"} |= "error"');
    model.setMode('code');
    model.setMode('builder');
    model.setMode('code');
    expect(model.state.draft).toBe('{service_name="checkout"} |= "error"');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('preserves a dirty draft when the applied query changes and can reload it', () => {
    const model = new QueryCodeScene();
    model.synchronize();
    model.setDraft('{service_name="checkout"} |= "error"');
    applied = '{service_name="payments"}';
    model.synchronize();
    expect(model.state.draft).toContain('error');
    expect(model.stale).toBe(true);
    model.reloadFromFilters();
    expect(model.state.draft).toBe(applied);
    expect(model.dirty).toBe(false);
  });

  it('marks a dirty draft stale after a data source change', () => {
    const model = new QueryCodeScene();
    model.synchronize();
    model.setDraft('{service_name="checkout"} |= "error"');
    datasource.setState({ value: 'another-loki' });
    model.synchronize();
    expect(model.stale).toBe(true);
  });

  it('applies a supported draft in one navigation with the current data source and relative time', () => {
    const navigate = jest.spyOn(locationService, 'push');
    const model = new QueryCodeScene();
    model.synchronize();
    model.setDraft('{service_name="payments"} |= "error"');
    model.run();
    expect(navigate).toHaveBeenCalledTimes(1);
    const url = new URL(String(navigate.mock.calls[0]?.[0]), 'http://localhost');
    expect(url.searchParams.get('var-ds')).toBe('loki');
    expect(url.searchParams.get('from')).toBe('now-1h');
    expect(url.searchParams.get('to')).toBe('now');
    expect(model.dirty).toBe(false);
    expect(reportAppInteraction).toHaveBeenCalledWith(
      USER_EVENTS_PAGES.service_details,
      USER_EVENTS_ACTIONS.service_details.query_code_applied
    );
  });

  it('keeps an unsupported query unchanged in the Explore fallback', () => {
    const model = new QueryCodeScene();
    model.synchronize();
    const expression = '{service_name="checkout"} | line_format "two  spaces"';
    model.setDraft(expression);
    const url = new URL(model.getExploreUrl(), 'http://localhost');
    expect(JSON.parse(url.searchParams.get('panes') ?? '{}')).toMatchObject({
      logs: { queries: [{ expr: expression }] },
    });
    const navigate = jest.spyOn(locationService, 'push');
    model.run();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('refreshes the Logs view when running the already applied query', () => {
    const model = new QueryCodeScene();
    model.synchronize();
    const refresh = jest.spyOn(sceneGraph.getTimeRange(model), 'onRefresh');
    const currentLocation = locationService.getLocation();
    jest
      .spyOn(locationService, 'getLocation')
      .mockReturnValue({ ...currentLocation, pathname: '/a/grafana-lokiexplore-app/explore/service/checkout/logs' });
    model.run();
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
