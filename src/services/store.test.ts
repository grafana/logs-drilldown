import { DataSourceInstanceListItem } from '@grafana/data';
import { getDataSourceInstanceList, getDefaultDataSourceInstanceListItem } from '@grafana/plugin-compat/datasources';
import { locationService } from '@grafana/runtime';
import { SceneObject } from '@grafana/scenes';

import { plugin } from '../module';
import { isEmbeddedLogs } from './extensions/embedding';
import {
  getDefaultDatasourceUid,
  getExpandedLogsView,
  getLogsVisualizationType,
  getLogsVolumeOption,
  getLogsVolumeView,
  setLogsVolumeOption,
  setLogsVolumeView,
} from './store';
import pluginJson from 'plugin.json';

jest.mock('../module', () => ({ plugin: { meta: { jsonData: {} } } }));

jest.mock('@grafana/plugin-compat/datasources', () => ({
  getDataSourceInstanceList: jest.fn(),
  getDefaultDataSourceInstanceListItem: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('./extensions/embedding', () => ({
  isEmbeddedLogs: jest.fn(),
}));

jest.mock('./routing', () => ({
  getRouteParams: jest.fn(() => ({ labelName: 'service_name', labelValue: 'svc' })),
}));

jest.mock('./variableGetters', () => ({
  getDataSourceName: jest.fn(() => 'loki'),
}));

jest.mock('./logger', () => ({
  logger: { error: jest.fn(), info: jest.fn(), warn: jest.fn() },
}));

function makeDs(overrides: Partial<DataSourceInstanceListItem> & { isDefault?: boolean }): DataSourceInstanceListItem {
  return {
    uid: 'uid',
    name: 'ds',
    type: 'loki',
    ...overrides,
  } as DataSourceInstanceListItem;
}

describe('getLogsVisualizationType', () => {
  beforeEach(() => {
    locationService.replace('/a/grafana-lokiexplore-app/explore');
    localStorage.clear();
    plugin.meta.jsonData = {};
  });

  afterEach(() => {
    locationService.replace('/a/grafana-lokiexplore-app/explore');
  });

  it('uses Logs when no browser preference or configured default exists', () => {
    expect(getLogsVisualizationType()).toBe('logs');
  });

  it.each(['logs', 'table', 'json'] as const)('uses the saved browser preference %s', (type) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', type);
    expect(getLogsVisualizationType()).toBe(type);
  });

  it.each(['logs', 'table', 'json'] as const)('uses the configured default %s without a browser preference', (type) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: type } };
    expect(getLogsVisualizationType()).toBe(type);
    expect(localStorage.length).toBe(0);
  });

  it('ignores invalid browser choices', () => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'invalid');
    expect(getLogsVisualizationType()).toBe('table');
  });

  it.each(['logs', 'table', 'json'] as const)('prefers the %s visualization in the URL', (type) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'json');
    const params = new URLSearchParams({ visualizationType: JSON.stringify(type) });
    locationService.replace(`/a/grafana-lokiexplore-app/explore?${params}`);
    expect(getLogsVisualizationType()).toBe(type);
    expect(localStorage.getItem('grafana.explore.logs.visualisationType')).toBe('json');
  });

  it.each(['invalid', '"invalid"', '{}', 'null', ''])('ignores an invalid URL visualization %s', (value) => {
    plugin.meta.jsonData = { visualSettings: { defaultVisualization: 'table' } };
    localStorage.setItem('grafana.explore.logs.visualisationType', 'json');
    const params = new URLSearchParams({ visualizationType: value });
    locationService.replace(`/a/grafana-lokiexplore-app/explore?${params}`);
    expect(getLogsVisualizationType()).toBe('json');
    localStorage.removeItem('grafana.explore.logs.visualisationType');
    expect(getLogsVisualizationType()).toBe('table');
  });
});

describe('getDefaultDatasourceUid', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests only Loki data sources', async () => {
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([]);

    await getDefaultDatasourceUid();

    expect(getDataSourceInstanceList).toHaveBeenCalledWith({ type: 'loki' });
  });

  it('returns the data source marked as default when present', async () => {
    const defaultDs = makeDs({ uid: 'default-uid', name: 'Default Loki', isDefault: true });
    const otherDs = makeDs({ uid: 'other-uid', name: 'grafanacloud-mystack-logs' });
    const items = [otherDs, defaultDs];
    jest.mocked(getDataSourceInstanceList).mockResolvedValue(items);

    await expect(getDefaultDatasourceUid()).resolves.toBe('default-uid');
  });

  it('uses the default data source helper when list items have no isDefault property', async () => {
    const defaultDs = makeDs({ uid: 'default-uid', name: 'Default Loki' });
    const otherDs = makeDs({ uid: 'other-uid', name: 'grafanacloud-mystack-logs' });
    const items = [otherDs, defaultDs];
    jest.mocked(getDataSourceInstanceList).mockResolvedValue(items);
    jest.mocked(getDefaultDataSourceInstanceListItem).mockResolvedValueOnce(defaultDs);

    await expect(getDefaultDatasourceUid()).resolves.toBe('default-uid');
    expect(getDefaultDataSourceInstanceListItem).toHaveBeenCalledWith(items);
  });

  it('prefers grafanacloud-*-logs by name when no default is set', async () => {
    const firstInList = makeDs({ uid: 'first-uid', name: 'Some Other Loki' });
    const grafanacloudDs = makeDs({ uid: 'grafanacloud-dev-logs', name: 'grafanacloud-dev-logs' });
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([firstInList, grafanacloudDs]);

    await expect(getDefaultDatasourceUid()).resolves.toBe('grafanacloud-dev-logs');
  });

  it('prefers grafanacloud-*-logs by uid when name is different', async () => {
    const firstInList = makeDs({ uid: 'first-uid', name: 'First' });
    const grafanacloudDs = makeDs({ uid: 'grafanacloud-prod-logs', name: 'Grafana Cloud Logs (prod)' });
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([firstInList, grafanacloudDs]);

    await expect(getDefaultDatasourceUid()).resolves.toBe('grafanacloud-prod-logs');
  });

  it('returns first in list when no default and no grafanacloud-*-logs match', async () => {
    const firstDs = makeDs({ uid: 'first-uid', name: 'First Loki' });
    const secondDs = makeDs({ uid: 'second-uid', name: 'Second Loki' });
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([firstDs, secondDs]);

    await expect(getDefaultDatasourceUid()).resolves.toBe('first-uid');
  });

  it('returns undefined when Loki list is empty', async () => {
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([]);

    await expect(getDefaultDatasourceUid()).resolves.toBeUndefined();
  });

  it('does not match grafanacloud-logs without stack name (single dash)', async () => {
    const exactName = makeDs({ uid: 'grafanacloud-logs', name: 'grafanacloud-logs' });
    const withStack = makeDs({ uid: 'grafanacloud-mystack-logs', name: 'grafanacloud-mystack-logs' });
    jest.mocked(getDataSourceInstanceList).mockResolvedValue([exactName, withStack]);

    await expect(getDefaultDatasourceUid()).resolves.toBe('grafanacloud-mystack-logs');
  });

  it('propagates list loading errors', async () => {
    const error = new Error('Failed to load data sources');
    jest.mocked(getDataSourceInstanceList).mockRejectedValue(error);

    await expect(getDefaultDatasourceUid()).rejects.toThrow(error);
  });
});

describe('getLogsVolumeOption', () => {
  const key = 'grafana.explore.logs.logsVolume.collapsed';

  beforeEach(() => {
    localStorage.clear();
    plugin.meta.jsonData = {};
  });

  it('starts expanded without saving a browser preference', () => {
    expect(getLogsVolumeOption('collapsed')).toBe(false);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it.each([true, false])('uses the organization collapsed default %s without saving a preference', (collapsed) => {
    plugin.meta.jsonData = { visualSettings: { logsVolume: { collapsed } } };
    expect(getLogsVolumeOption('collapsed')).toBe(collapsed);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it.each([true, false])('keeps the saved collapsed preference %s ahead of the organization default', (collapsed) => {
    plugin.meta.jsonData = { visualSettings: { logsVolume: { collapsed: !collapsed } } };
    setLogsVolumeOption('collapsed', JSON.stringify(collapsed));
    expect(getLogsVolumeOption('collapsed')).toBe(collapsed);
    expect(localStorage.getItem(key)).toBe(JSON.stringify(collapsed));
  });
});

describe('getExpandedLogsView', () => {
  // isEmbeddedLogs walks the scene graph, so mock its result. Everything else uses real localStorage (jsdom).
  const sceneRef = {} as SceneObject;
  const NON_EMBEDDED_KEY = `${pluginJson.id}.logs.expanded`;
  const EMBEDDED_KEY = `${pluginJson.id}.logs.embedded.expanded`;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    plugin.meta.jsonData = {};
  });

  describe('when not embedded', () => {
    beforeEach(() => jest.mocked(isEmbeddedLogs).mockReturnValue(false));

    it('returns false when nothing is stored', () => {
      expect(getExpandedLogsView(sceneRef)).toBe(false);
    });

    it('uses the organization default without saving a browser preference', () => {
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: true } };
      expect(getExpandedLogsView(sceneRef)).toBe(true);
      expect(localStorage.getItem(NON_EMBEDDED_KEY)).toBeNull();
    });

    it.each([true, false])('keeps a saved %s preference ahead of the organization default', (expanded) => {
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: !expanded } };
      localStorage.setItem(NON_EMBEDDED_KEY, JSON.stringify(expanded));
      expect(getExpandedLogsView(sceneRef)).toBe(expanded);
    });

    it('uses an explicitly disabled organization default', () => {
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: false } };
      expect(getExpandedLogsView(sceneRef)).toBe(false);
    });

    it('returns true when stored value is "true"', () => {
      localStorage.setItem(NON_EMBEDDED_KEY, 'true');
      expect(getExpandedLogsView(sceneRef)).toBe(true);
    });

    it('returns false when stored value is "false"', () => {
      localStorage.setItem(NON_EMBEDDED_KEY, 'false');
      expect(getExpandedLogsView(sceneRef)).toBe(false);
    });

    it('returns false the stored value is not valid JSON', () => {
      localStorage.setItem(NON_EMBEDDED_KEY, 'not-json');
      expect(getExpandedLogsView(sceneRef)).toBe(false);
    });
  });

  describe('when embedded', () => {
    beforeEach(() => jest.mocked(isEmbeddedLogs).mockReturnValue(true));

    it('defaults to true when nothing is stored', () => {
      expect(getExpandedLogsView(sceneRef)).toBe(true);
    });

    it('keeps its expanded default when the organization default is disabled', () => {
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: false } };
      expect(getExpandedLogsView(sceneRef)).toBe(true);
    });

    it('respects a stored "false" preference over the embedded default', () => {
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: true } };
      localStorage.setItem(EMBEDDED_KEY, 'false');
      expect(getExpandedLogsView(sceneRef)).toBe(false);
    });

    it('respects a stored "true" preference over the embedded default', () => {
      localStorage.setItem(EMBEDDED_KEY, 'true');
      expect(getExpandedLogsView(sceneRef)).toBe(true);
    });
  });
});

describe('logs volume view', () => {
  const sceneRef = {} as SceneObject;

  beforeEach(() => {
    localStorage.clear();
    jest.mocked(isEmbeddedLogs).mockReturnValue(false);
  });

  it('returns null when nothing is stored', () => {
    expect(getLogsVolumeView(sceneRef)).toBeNull();
  });

  it('stores and clears the selected view', () => {
    setLogsVolumeView(sceneRef, 'max');
    expect(getLogsVolumeView(sceneRef)).toBe('max');
    setLogsVolumeView(sceneRef, undefined);
    expect(getLogsVolumeView(sceneRef)).toBeNull();
  });
});
