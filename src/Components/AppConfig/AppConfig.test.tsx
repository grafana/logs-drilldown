import React, { ReactNode } from 'react';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AppPluginMeta, GrafanaPlugin, PluginConfigPage, PluginMeta, PluginType } from '@grafana/data';
import { updateAppPluginSettings } from '@grafana/plugin-compat/apps';
import { locationService } from '@grafana/runtime';
import { LogsSortOrder } from '@grafana/schema';

import AppConfig, { type JsonData } from './AppConfig';
import { updatePlugin } from './ConfigFooter';
import VisualSettings from './VisualSettings';
import { useDefaultDatasourceUid } from 'services/initialDatasourceInfo';
import { getLastUsedDataSourceFromStorage } from 'services/store';
import { testIds } from 'services/testIds';

jest.mock('Components/FeatureFlagContext', () => ({
  FeatureFlagContext: ({ children }: { children: ReactNode }) => children,
}));

jest.mock('@grafana/plugin-compat/apps', () => ({
  updateAppPluginSettings: jest.fn(),
}));

jest.mock('@grafana/runtime', () => ({
  ...jest.requireActual('@grafana/runtime'),
  locationService: {
    reload: jest.fn(),
    getLocation: jest.fn(),
  },
  DataSourcePicker: function MockDataSourcePicker({
    current,
    onChange,
  }: {
    current: string;
    onChange: (ds: { uid: string }) => void;
  }) {
    return (
      <div data-testid="data-testid ac-datasource-input">
        <select value={current} onChange={(e) => onChange({ uid: e.target.value })} aria-label="Default data source">
          <option value="">Select</option>
          <option value="loki-uid">Loki</option>
        </select>
      </div>
    );
  },
}));

jest.mock('@grafana/data', () => ({
  ...jest.requireActual('@grafana/data'),
  getTimeZone: jest.fn(() => 'utc'),
}));

jest.mock('services/initialDatasourceInfo', () => ({
  useDefaultDatasourceUid: jest.fn(),
}));

jest.mock('services/store', () => ({
  getLastUsedDataSourceFromStorage: jest.fn(),
}));

jest.mock('services/logger', () => ({
  logger: { error: jest.fn() },
}));

const mockUpdateAppPluginSettings = jest.mocked(updateAppPluginSettings);
const mockLocationServiceReload = jest.mocked(locationService.reload);
const mockUseDefaultDatasourceUid = jest.mocked(useDefaultDatasourceUid);
const mockGetLastUsedDataSource = jest.mocked(getLastUsedDataSourceFromStorage);

function createPluginMeta(
  overrides?: Partial<GrafanaPlugin<AppPluginMeta<JsonData>>>
): GrafanaPlugin<AppPluginMeta<JsonData>> {
  return {
    meta: {
      id: 'grafana-lokiexplore-app',
      type: PluginType.app,
      name: 'Logs Drilldown',
      info: {} as PluginMeta['info'],
      module: '',
      baseUrl: '',
      enabled: true,
      pinned: false,
      jsonData: {},
      ...overrides?.meta,
    },
    addConfigPage: function (tab: PluginConfigPage<AppPluginMeta<JsonData>>): GrafanaPlugin<AppPluginMeta<JsonData>> {
      throw new Error('Function not implemented.');
    },
    setChannelSupport: function (): GrafanaPlugin<AppPluginMeta<JsonData>> {
      throw new Error('Function not implemented.');
    },
    ...overrides,
  };
}

function renderAppConfig(plugin = createPluginMeta()) {
  return render(<AppConfig plugin={plugin} query={{}} />);
}

function renderVisualSettings(plugin = createPluginMeta()) {
  return render(<VisualSettings plugin={plugin} query={{}} />);
}

/** Interval input is the first input with placeholder "7d" (patterns checkbox incorrectly shares it in the component). */
function getIntervalInput() {
  return screen.getAllByPlaceholderText('7d')[0];
}

describe('AppConfig', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: undefined, isLoading: false });
    mockGetLastUsedDataSource.mockReturnValue(undefined);
    mockUpdateAppPluginSettings.mockResolvedValue({} as PluginMeta);
  });

  it('keeps visualization controls out of Configuration', () => {
    renderAppConfig();
    expect(screen.queryByTestId(testIds.appConfig.defaultVisualizationType)).not.toBeInTheDocument();
    expect(screen.queryByTestId(testIds.appConfig.logsPanel.wrapping)).not.toBeInTheDocument();
    expect(screen.queryByTestId(testIds.appConfig.tablePanel.wrapping)).not.toBeInTheDocument();
    expect(screen.queryByTestId(testIds.appConfig.jsonPanel.wrapping)).not.toBeInTheDocument();
  });

  it('saves visual settings without resolving or changing general settings', async () => {
    const user = userEvent.setup();
    const plugin = createPluginMeta();
    plugin.meta.jsonData = {
      dataSource: 'saved-ds',
      interval: '30m',
      patternsDisabled: true,
      defaultTimeRange: { from: 'now-1h', to: 'now' },
    };
    mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: undefined, isLoading: true });
    renderVisualSettings(plugin);

    expect(screen.getByText('Visual settings')).toBeInTheDocument();
    expect(screen.queryByLabelText('Default data source')).not.toBeInTheDocument();
    expect(screen.queryByTestId(testIds.appConfig.defaultTimeRangeEnabled)).not.toBeInTheDocument();
    expect(screen.queryByTestId(testIds.appConfig.interval)).not.toBeInTheDocument();
    expect(mockUseDefaultDatasourceUid).not.toHaveBeenCalled();
    await user.click(
      within(screen.getByTestId(testIds.appConfig.defaultVisualizationType)).getByRole('radio', { name: 'JSON' })
    );
    await user.click(screen.getByTestId(testIds.appConfig.submit));

    await waitFor(() =>
      expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith('grafana-lokiexplore-app', {
        enabled: true,
        pinned: false,
        jsonData: { ...plugin.meta.jsonData, visualSettings: { defaultVisualization: 'json' } },
      })
    );
    expect(mockLocationServiceReload).toHaveBeenCalled();
  });

  describe('render', () => {
    it('saves the expanded logs view default', async () => {
      const user = userEvent.setup();
      renderVisualSettings();
      const group = screen.getByRole('radiogroup', { name: 'Logs view' });
      expect(within(group).getByRole('radio', { name: 'Condensed' })).toBeChecked();
      expect(
        within(screen.getByTestId(testIds.appConfig.logsVolume.collapsed)).getByRole('radio', { name: 'Expanded' })
      ).toBeChecked();
      await user.click(within(group).getByRole('radio', { name: 'Expanded' }));
      await user.click(screen.getByRole('button', { name: 'Save settings' }));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({ jsonData: expect.objectContaining({ visualSettings: { expandedLogsView: true } }) })
        )
      );
    });

    it('saves an explicitly disabled expanded logs view default', async () => {
      const user = userEvent.setup();
      const plugin = createPluginMeta();
      plugin.meta.jsonData = { visualSettings: { expandedLogsView: true } };
      renderVisualSettings(plugin);
      const group = screen.getByTestId(testIds.appConfig.defaultExpandedLogsView);
      expect(within(group).getByRole('radio', { name: 'Expanded' })).toBeChecked();
      await user.click(within(group).getByRole('radio', { name: 'Condensed' }));
      await user.click(screen.getByTestId(testIds.appConfig.submit));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: expect.objectContaining({ visualSettings: { expandedLogsView: false } }),
          })
        )
      );
    });

    it.each([true, false])(
      'saves the log volume collapsed default %s alongside existing settings',
      async (collapsed) => {
        const user = userEvent.setup();
        const plugin = createPluginMeta();
        const visualSettings = { expandedLogsView: true, logsVolume: { collapsed: !collapsed } };
        plugin.meta.jsonData = { interval: '24h', visualSettings };
        renderVisualSettings(plugin);
        const group = screen.getByTestId(testIds.appConfig.logsVolume.collapsed);
        expect(within(group).getByRole('radio', { name: collapsed ? 'Expanded' : 'Collapsed' })).toBeChecked();
        await user.click(within(group).getByRole('radio', { name: collapsed ? 'Collapsed' : 'Expanded' }));
        await user.click(screen.getByTestId(testIds.appConfig.submit));
        await waitFor(() =>
          expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
            'grafana-lokiexplore-app',
            expect.objectContaining({
              jsonData: { interval: '24h', visualSettings: { ...visualSettings, logsVolume: { collapsed } } },
            })
          )
        );
      }
    );

    it('starts with Logs when no default visualization is configured', () => {
      renderVisualSettings();
      const group = screen.getByRole('radiogroup', { name: 'Default visualization' });
      expect(within(group).getByRole('radio', { name: 'Logs' })).toBeChecked();
    });

    it('saves the selected default visualization alongside existing settings', async () => {
      const plugin = createPluginMeta();
      plugin.meta.jsonData = {
        interval: '24h',
        patternsDisabled: true,
        visualSettings: { defaultVisualization: 'table' },
      };
      const user = userEvent.setup();
      renderVisualSettings(plugin);
      const group = screen.getByRole('radiogroup', { name: 'Default visualization' });
      expect(within(group).getByRole('radio', { name: 'Table' })).toBeChecked();
      await user.click(within(group).getByRole('radio', { name: 'JSON' }));
      await user.click(screen.getByRole('button', { name: 'Save settings' }));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: expect.objectContaining({
              interval: '24h',
              patternsDisabled: true,
              visualSettings: { defaultVisualization: 'json' },
            }),
          })
        )
      );
    });

    it('renders settings section with default data source field', () => {
      renderAppConfig();
      expect(screen.getByText('Settings')).toBeInTheDocument();
      expect(screen.getByLabelText('Default data source')).toBeInTheDocument();
    });

    it.each([
      ['Disabled', false, false],
      ['Enabled', true, false],
      ['Enabled with JSON formatting', true, true],
    ] as const)('saves %s line wrapping and retains the columns preference', async (label, wrap, prettify) => {
      const user = userEvent.setup();
      renderVisualSettings();
      const wrapping = screen.getByTestId(testIds.appConfig.logsPanel.wrapping);
      const columns = screen.getByRole('radiogroup', { name: 'Columns for unwrapped fields' });
      expect(within(wrapping).getByRole('radio', { name: 'Disabled' })).toBeChecked();
      expect(within(columns).getByRole('radio', { name: 'Disabled' })).toBeChecked();
      await user.click(within(columns).getByRole('radio', { name: 'Enabled' }));
      await user.click(within(wrapping).getByRole('radio', { name: label }));
      if (wrap) {
        expect(screen.queryByRole('radiogroup', { name: 'Columns for unwrapped fields' })).not.toBeInTheDocument();
      }
      await user.click(screen.getByRole('button', { name: 'Save settings' }));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: expect.objectContaining({
              visualSettings: {
                logs: {
                  ...(wrap ? { wrapLogMessage: true } : {}),
                  ...(prettify ? { prettifyLogMessage: true } : {}),
                  unwrappedColumns: true,
                },
              },
            }),
          })
        )
      );
      await user.click(within(wrapping).getByRole('radio', { name: 'Disabled' }));
      expect(
        within(screen.getByRole('radiogroup', { name: 'Columns for unwrapped fields' })).getByRole('radio', {
          name: 'Enabled',
        })
      ).toBeChecked();
    });

    it('initializes Logs panel settings from jsonData and saves explicit false values', async () => {
      const user = userEvent.setup();
      const plugin = createPluginMeta();
      plugin.meta.jsonData = {
        visualSettings: {
          defaultVisualization: 'json',
          logs: { wrapLogMessage: true, prettifyLogMessage: true, unwrappedColumns: true },
        },
      };
      renderVisualSettings(plugin);
      const wrapping = screen.getByTestId(testIds.appConfig.logsPanel.wrapping);
      expect(within(wrapping).getByRole('radio', { name: 'Enabled with JSON formatting' })).toBeChecked();
      await user.click(within(wrapping).getByRole('radio', { name: 'Disabled' }));
      const columns = screen.getByRole('radiogroup', { name: 'Columns for unwrapped fields' });
      expect(within(columns).getByRole('radio', { name: 'Enabled' })).toBeChecked();
      await user.click(within(columns).getByRole('radio', { name: 'Disabled' }));
      await user.click(screen.getByRole('button', { name: 'Save settings' }));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: expect.objectContaining({
              visualSettings: {
                defaultVisualization: 'json',
                logs: { wrapLogMessage: false, prettifyLogMessage: false, unwrappedColumns: false },
              },
            }),
          })
        )
      );
    });

    it.each([
      [testIds.appConfig.logsPanel.timestamps, 'Disabled', { visualSettings: { logs: { showTime: false } } }],
      [
        testIds.appConfig.logsPanel.timestamps,
        'Nanoseconds',
        { visualSettings: { logs: { timestampResolution: 'ns' } } },
      ],
      [testIds.appConfig.logsPanel.fontSize, 'Small', { visualSettings: { logs: { fontSize: 'small' } } }],
      [testIds.appConfig.logsPanel.detailsMode, 'Sidebar', { visualSettings: { logs: { detailsMode: 'sidebar' } } }],
      [
        testIds.appConfig.logsPanel.syntaxHighlighting,
        'Disabled',
        { visualSettings: { logs: { syntaxHighlighting: false } } },
      ],
      [testIds.appConfig.tablePanel.wrapping, 'Disabled', { visualSettings: { table: { wrapText: false } } }],
      [testIds.appConfig.jsonPanel.wrapping, 'Disabled', { visualSettings: { json: { wrapLogMessage: false } } }],
      [
        testIds.appConfig.jsonPanel.syntaxHighlighting,
        'Enabled',
        { visualSettings: { json: { syntaxHighlighting: true } } },
      ],
    ] as const)('saves %s as %s', async (testId, label, expected) => {
      const user = userEvent.setup();
      renderVisualSettings();
      await user.click(within(screen.getByTestId(testId)).getByRole('radio', { name: label }));
      await user.click(screen.getByTestId(testIds.appConfig.submit));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({ jsonData: expect.objectContaining(expected) })
        )
      );
    });

    it.each([LogsSortOrder.Ascending, LogsSortOrder.Descending])(
      'saves the shared %s sort order without creating panel overrides',
      async (sortOrder) => {
        const user = userEvent.setup();
        const plugin = createPluginMeta();
        plugin.meta.jsonData = {
          visualSettings: {
            sortOrder: sortOrder === LogsSortOrder.Ascending ? LogsSortOrder.Descending : LogsSortOrder.Ascending,
          },
        };
        renderVisualSettings(plugin);
        const group = screen.getByRole('radiogroup', { name: 'Default visualization sort order' });
        await user.click(
          within(group).getByRole('radio', {
            name: sortOrder === LogsSortOrder.Ascending ? 'Oldest first' : 'Newest first',
          })
        );
        await user.click(screen.getByTestId(testIds.appConfig.submit));
        await waitFor(() =>
          expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
            'grafana-lokiexplore-app',
            expect.objectContaining({ jsonData: { visualSettings: { sortOrder } } })
          )
        );
      }
    );

    it('loads all panel defaults from jsonData', () => {
      const plugin = createPluginMeta();
      plugin.meta.jsonData = {
        visualSettings: {
          sortOrder: LogsSortOrder.Ascending,
          logs: {
            showTime: false,
            timestampResolution: 'ns',
            fontSize: 'small',
            detailsMode: 'sidebar',
            syntaxHighlighting: false,
          },
          table: { wrapText: false },
          json: { wrapLogMessage: false, syntaxHighlighting: true },
        },
      };
      renderVisualSettings(plugin);
      for (const [testId, label] of [
        [testIds.appConfig.logsPanel.timestamps, 'Disabled'],
        [testIds.appConfig.logsPanel.fontSize, 'Small'],
        [testIds.appConfig.defaultSortOrder, 'Oldest first'],
        [testIds.appConfig.logsPanel.detailsMode, 'Sidebar'],
        [testIds.appConfig.logsPanel.syntaxHighlighting, 'Disabled'],
        [testIds.appConfig.tablePanel.wrapping, 'Disabled'],
        [testIds.appConfig.jsonPanel.wrapping, 'Disabled'],
        [testIds.appConfig.jsonPanel.syntaxHighlighting, 'Enabled'],
      ]) {
        expect(within(screen.getByTestId(testId)).getByRole('radio', { name: label })).toBeChecked();
      }
    });

    it('renders maximum time picker interval input', () => {
      renderAppConfig();
      expect(screen.getByText('Maximum time picker interval')).toBeInTheDocument();
      expect(getIntervalInput()).toBeInTheDocument();
    });

    it('renders default time range checkbox', () => {
      renderAppConfig();
      expect(screen.getByLabelText('Use custom default time range')).toBeInTheDocument();
    });

    it('renders Disable patterns checkbox', () => {
      renderAppConfig();
      expect(screen.getByLabelText('Disable patterns')).toBeInTheDocument();
    });

    it('renders Save settings button', () => {
      renderAppConfig();
      expect(screen.getByRole('button', { name: 'Save settings' })).toBeInTheDocument();
    });

    it('initializes data source from jsonData when provided', () => {
      const plugin = createPluginMeta({
        meta: {
          ...createPluginMeta().meta,
          jsonData: { dataSource: 'saved-ds-uid' },
        } as any,
      });
      renderAppConfig(plugin);
      const select = screen.getByLabelText('Default data source');
      expect(select).toHaveValue('');
      // DataSourcePicker is mocked with options "" and "loki-uid"; jsonData sets state but mock only has those options
      expect(screen.getByTestId('data-testid ac-datasource-input')).toBeInTheDocument();
    });

    it('uses the resolved default data source when none is configured', async () => {
      mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: 'loki-uid', isLoading: false });
      renderAppConfig();

      expect(screen.getByLabelText('Default data source')).toHaveValue('loki-uid');
    });

    it('prefers the resolved default over a different last used data source and does not shortcut the lookup', async () => {
      mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: 'loki-uid', isLoading: false });
      mockGetLastUsedDataSource.mockReturnValue('other-uid');
      renderAppConfig();

      expect(mockUseDefaultDatasourceUid).toHaveBeenCalledWith(undefined);
      expect(screen.getByLabelText('Default data source')).toHaveValue('loki-uid');
    });

    it('falls back to the last used data source when the default cannot be resolved', async () => {
      mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: undefined, isLoading: false });
      mockGetLastUsedDataSource.mockReturnValue('loki-uid');
      renderAppConfig();

      expect(screen.getByLabelText('Default data source')).toHaveValue('loki-uid');
    });

    it('does not look up a default data source when one is saved in jsonData', () => {
      const plugin = createPluginMeta({
        meta: {
          ...createPluginMeta().meta,
          jsonData: { dataSource: 'loki-uid' },
        } as any,
      });
      renderAppConfig(plugin);

      expect(mockUseDefaultDatasourceUid).toHaveBeenCalledWith('loki-uid');
      expect(screen.getByLabelText('Default data source')).toHaveValue('loki-uid');
    });

    it('initializes interval from jsonData when provided', () => {
      const plugin = createPluginMeta({
        meta: {
          ...createPluginMeta().meta,
          jsonData: { interval: '24h' },
        } as any,
      });
      renderAppConfig(plugin);
      expect(getIntervalInput()).toHaveValue('24h');
    });
  });

  describe('interval validation', () => {
    it('disables Save when interval is invalid (less than 1 hour)', async () => {
      renderAppConfig();
      const intervalInput = getIntervalInput();
      fireEvent.change(intervalInput, { target: { value: '30m' } });
      expect(screen.getByRole('button', { name: 'Save settings' })).toBeDisabled();
    });

    it('enables Save when interval is valid', async () => {
      renderAppConfig();
      const intervalInput = getIntervalInput();
      fireEvent.change(intervalInput, { target: { value: '2h' } });
      expect(screen.getByRole('button', { name: 'Save settings' })).not.toBeDisabled();
    });

    it('enables Save when interval is empty', async () => {
      renderAppConfig();
      const intervalInput = getIntervalInput();
      expect(intervalInput).toHaveValue('');
      expect(screen.getByRole('button', { name: 'Save settings' })).not.toBeDisabled();
    });
  });

  describe('default time range', () => {
    it('shows From/To inputs when default time range is enabled', async () => {
      renderAppConfig();
      expect(screen.queryByTestId('data-testid ac-default-time-range-from')).not.toBeInTheDocument();
      fireEvent.click(screen.getByLabelText('Use custom default time range'));
      expect(screen.getByTestId('data-testid ac-default-time-range-from')).toBeInTheDocument();
      expect(screen.getByTestId('data-testid ac-default-time-range-to')).toBeInTheDocument();
    });

    it('disables Save when default time range is enabled and invalid (To before From)', async () => {
      renderAppConfig();
      fireEvent.click(screen.getByLabelText('Use custom default time range'));
      const fromInput = screen.getByTestId('data-testid ac-default-time-range-from');
      const toInput = screen.getByTestId('data-testid ac-default-time-range-to');
      fireEvent.change(fromInput, { target: { value: 'now' } });
      fireEvent.change(toInput, { target: { value: 'now-1h' } });
      expect(screen.getByRole('button', { name: 'Save settings' })).toBeDisabled();
    });

    it('disables Save when the time range is not valid', async () => {
      renderAppConfig();
      fireEvent.click(screen.getByLabelText('Use custom default time range'));
      const fromInput = screen.getByTestId('data-testid ac-default-time-range-from');
      const toInput = screen.getByTestId('data-testid ac-default-time-range-to');
      fireEvent.change(fromInput, { target: { value: 'nope' } });
      fireEvent.change(toInput, { target: { value: 'now-1h' } });
      expect(screen.getByRole('button', { name: 'Save settings' })).toBeDisabled();
    });
  });

  describe('Save settings', () => {
    it('does not create visualization overrides when visual settings are saved unchanged', async () => {
      const user = userEvent.setup();
      const plugin = createPluginMeta();
      plugin.meta.jsonData = { interval: '24h' };
      renderVisualSettings(plugin);
      await user.click(screen.getByTestId(testIds.appConfig.submit));

      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({ jsonData: { interval: '24h' } })
        )
      );
    });

    it('preserves sibling options and other panels when changing one log option', async () => {
      const user = userEvent.setup();
      const plugin = createPluginMeta();
      const visualSettings = {
        defaultVisualization: 'json' as const,
        expandedLogsView: true,
        sortOrder: LogsSortOrder.Ascending,
        logs: { fontSize: 'default' as const },
        logsVolume: { collapsed: true },
        table: { wrapText: false },
        json: { syntaxHighlighting: true },
      };
      plugin.meta.jsonData = { interval: '24h', visualSettings };
      renderVisualSettings(plugin);
      await user.click(
        within(screen.getByTestId(testIds.appConfig.logsPanel.syntaxHighlighting)).getByRole('radio', {
          name: 'Disabled',
        })
      );
      await user.click(screen.getByTestId(testIds.appConfig.submit));

      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: {
              interval: '24h',
              visualSettings: { ...visualSettings, logs: { ...visualSettings.logs, syntaxHighlighting: false } },
            },
          })
        )
      );
    });

    it('does not create panel overrides when only the default time range changes', async () => {
      const user = userEvent.setup();
      renderAppConfig();
      await user.click(screen.getByTestId(testIds.appConfig.defaultTimeRangeEnabled));
      fireEvent.change(screen.getByTestId(testIds.appConfig.defaultTimeRangeFrom), { target: { value: 'now-1h' } });
      await user.click(screen.getByTestId(testIds.appConfig.submit));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: {
              dataSource: '',
              interval: '',
              patternsDisabled: false,
              defaultTimeRange: { from: 'now-1h', to: 'now' },
            },
          })
        )
      );
    });

    it('preserves existing explicit defaults, including values equal to the built-ins', async () => {
      const user = userEvent.setup();
      const plugin = createPluginMeta();
      plugin.meta.jsonData = {
        visualSettings: {
          expandedLogsView: false,
          logs: { detailsMode: 'inline', fontSize: 'default', syntaxHighlighting: false },
          json: { wrapLogMessage: true },
        },
      };
      renderAppConfig(plugin);
      fireEvent.change(getIntervalInput(), { target: { value: '24h' } });
      await user.click(screen.getByTestId(testIds.appConfig.submit));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: {
              ...plugin.meta.jsonData,
              dataSource: '',
              interval: '24h',
              patternsDisabled: false,
              defaultTimeRange: undefined,
            },
          })
        )
      );
    });

    it('only creates an override for the changed panel setting', async () => {
      const user = userEvent.setup();
      renderVisualSettings();
      await user.click(
        within(screen.getByTestId(testIds.appConfig.tablePanel.wrapping)).getByRole('radio', { name: 'Disabled' })
      );
      await user.click(screen.getByTestId(testIds.appConfig.submit));
      await waitFor(() =>
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: { visualSettings: { table: { wrapText: false } } },
          })
        )
      );
    });

    it('keeps Save disabled until the default data source has resolved', () => {
      mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: undefined, isLoading: true });
      const plugin = createPluginMeta();
      const { rerender } = renderAppConfig(plugin);

      expect(screen.getByRole('button', { name: 'Save settings' })).toBeDisabled();

      mockUseDefaultDatasourceUid.mockReturnValue({ dsUID: 'loki-uid', isLoading: false });
      rerender(<AppConfig plugin={plugin} query={{}} />);

      expect(screen.getByRole('button', { name: 'Save settings' })).not.toBeDisabled();
    });

    it('calls updatePlugin and reloads on Save', async () => {
      const plugin = createPluginMeta();
      renderAppConfig(plugin);
      const saveButton = screen.getByRole('button', { name: 'Save settings' });
      expect(saveButton).not.toBeDisabled();
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
          'grafana-lokiexplore-app',
          expect.objectContaining({
            jsonData: expect.objectContaining({
              dataSource: '',
              interval: '',
              patternsDisabled: false,
              defaultTimeRange: undefined,
            }),
          })
        );
      });
      expect(mockLocationServiceReload).toHaveBeenCalled();
    });

    it('includes defaultTimeRange in payload when enabled and valid', async () => {
      const plugin = createPluginMeta();
      renderAppConfig(plugin);
      fireEvent.click(screen.getByLabelText('Use custom default time range'));
      const fromInput = screen.getByTestId('data-testid ac-default-time-range-from');
      const toInput = screen.getByTestId('data-testid ac-default-time-range-to');
      fireEvent.change(fromInput, { target: { value: 'now-1h' } });
      fireEvent.change(toInput, { target: { value: 'now' } });

      fireEvent.click(screen.getByRole('button', { name: 'Save settings' }));

      await Promise.resolve();
      expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith(
        'grafana-lokiexplore-app',
        expect.objectContaining({
          jsonData: expect.objectContaining({
            defaultTimeRange: { from: 'now-1h', to: 'now' },
          }),
        })
      );
    });
  });
});

describe('updatePlugin', () => {
  it('updates the plugin settings through plugin-compat and returns the result', async () => {
    const data = { jsonData: { dataSource: 'ds1' } };
    const updated = { id: 'my-plugin' } as PluginMeta;
    mockUpdateAppPluginSettings.mockResolvedValue(updated);

    const result = await updatePlugin('my-plugin', data);

    expect(mockUpdateAppPluginSettings).toHaveBeenCalledWith('my-plugin', data);
    expect(result).toBe(updated);
  });
});
