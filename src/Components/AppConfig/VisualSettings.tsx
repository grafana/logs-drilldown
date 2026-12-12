import React, { useState } from 'react';

import { AppPluginMeta, LogsSortOrder, PluginConfigPageProps } from '@grafana/data';
import { t } from '@grafana/i18n';
import { Box, Field, FieldSet, RadioButtonGroup, Text } from '@grafana/ui';

import type { JsonData } from './AppConfig';
import { ConfigFooter } from './ConfigFooter';
import { FeatureFlagContext } from 'Components/FeatureFlagContext';
import type { LogsVisualizationType } from 'services/store';
import { testIds } from 'services/testIds';
import { getObjectKeys } from 'services/utils';

type VisualSettingsConfig = NonNullable<JsonData['visualSettings']>;

type State = {
  defaultVisualization: LogsVisualizationType;
  expandedLogsView: boolean;
  json: Required<NonNullable<VisualSettingsConfig['json']>>;
  logs: Required<NonNullable<VisualSettingsConfig['logs']>>;
  logsVolume: Required<NonNullable<VisualSettingsConfig['logsVolume']>>;
  table: Required<NonNullable<VisualSettingsConfig['table']>>;
};

const VisualSettings = ({ plugin }: PluginConfigPageProps<AppPluginMeta<JsonData>>) => {
  const { jsonData } = plugin.meta;
  const configuredVisualSettings = jsonData?.visualSettings;
  const initialState: State = {
    defaultVisualization: configuredVisualSettings?.defaultVisualization ?? 'logs',
    expandedLogsView: configuredVisualSettings?.expandedLogsView ?? false,
    logs: {
      wrapLogMessage: configuredVisualSettings?.logs?.wrapLogMessage ?? false,
      prettifyLogMessage: configuredVisualSettings?.logs?.prettifyLogMessage ?? false,
      unwrappedColumns: configuredVisualSettings?.logs?.unwrappedColumns ?? false,
      showTime: configuredVisualSettings?.logs?.showTime ?? true,
      timestampResolution: configuredVisualSettings?.logs?.timestampResolution ?? 'ms',
      fontSize: configuredVisualSettings?.logs?.fontSize ?? 'default',
      sortOrder: configuredVisualSettings?.logs?.sortOrder ?? LogsSortOrder.Descending,
      detailsMode: configuredVisualSettings?.logs?.detailsMode ?? 'inline',
      syntaxHighlighting: configuredVisualSettings?.logs?.syntaxHighlighting ?? true,
    },
    logsVolume: {
      collapsed: configuredVisualSettings?.logsVolume?.collapsed ?? false,
    },
    table: {
      wrapText: configuredVisualSettings?.table?.wrapText ?? true,
      sortOrder: configuredVisualSettings?.table?.sortOrder ?? LogsSortOrder.Descending,
    },
    json: {
      sortOrder: configuredVisualSettings?.json?.sortOrder ?? LogsSortOrder.Descending,
      wrapLogMessage: configuredVisualSettings?.json?.wrapLogMessage ?? true,
      syntaxHighlighting: configuredVisualSettings?.json?.syntaxHighlighting ?? false,
    },
  };
  const [state, setState] = useState<State>(initialState);

  const visualSettings: VisualSettingsConfig = { ...configuredVisualSettings };
  if (state.defaultVisualization !== initialState.defaultVisualization) {
    visualSettings.defaultVisualization = state.defaultVisualization;
  }
  if (state.expandedLogsView !== initialState.expandedLogsView) {
    visualSettings.expandedLogsView = state.expandedLogsView;
  }
  for (const panel of ['logs', 'table', 'json', 'logsVolume'] as const) {
    const current = state[panel];
    const initial = initialState[panel];
    const changes = Object.fromEntries(
      getObjectKeys(current)
        .filter((key) => current[key] !== initial[key])
        .map((key) => [key, current[key]])
    );
    if (Object.keys(changes).length) {
      visualSettings[panel] = { ...configuredVisualSettings?.[panel], ...changes };
    }
  }

  return (
    <FeatureFlagContext>
      <div data-testid={testIds.appConfig.visualSettings}>
        <FieldSet label={t('components.app-config.visual-settings.title', 'Visual settings')}>
          <Field
            label={t('components.app-config.visualization.title', 'Default visualization')}
            description={t(
              'components.app-config.visualization.description',
              'Choose the initial visualization for your organization. URL settings and browser preferences take precedence.'
            )}
          >
            <RadioButtonGroup<LogsVisualizationType>
              aria-label={t('components.app-config.visualization.type', 'Default visualization')}
              data-testid={testIds.appConfig.defaultVisualizationType}
              options={[
                { label: t('components.app-config.visualization.logs', 'Logs'), value: 'logs' },
                { label: t('components.app-config.visualization.table', 'Table'), value: 'table' },
                { label: t('components.app-config.visualization.json', 'JSON'), value: 'json' },
              ]}
              value={state.defaultVisualization}
              size="sm"
              onChange={(defaultVisualization) => setState({ ...state, defaultVisualization })}
            />
          </Field>

          <Field
            label={t('components.app-config.logs-volume.title', 'Log volume')}
            description={t(
              'components.app-config.logs-volume.description',
              'Choose whether the log volume chart starts expanded or collapsed. Saved browser preferences take precedence.'
            )}
          >
            <RadioButtonGroup<boolean>
              aria-label={t('components.app-config.logs-volume.title', 'Log volume')}
              data-testid={testIds.appConfig.logsVolume.collapsed}
              options={[
                { label: t('components.app-config.interface.expanded', 'Expanded'), value: false },
                { label: t('components.app-config.interface.collapsed', 'Collapsed'), value: true },
              ]}
              value={state.logsVolume.collapsed}
              size="sm"
              onChange={(collapsed) => setState({ ...state, logsVolume: { ...state.logsVolume, collapsed } })}
            />
          </Field>

          <Field
            label={t('components.app-config.expanded-logs-view.title', 'Logs view')}
            description={t(
              'components.app-config.expanded-logs-view.description',
              'Choose whether the logs panel fills the screen in Logs, Table, and JSON views. Saved browser preferences take precedence. Does not affect embedded logs.'
            )}
          >
            <RadioButtonGroup<boolean>
              aria-label={t('components.app-config.expanded-logs-view.title', 'Logs view')}
              data-testid={testIds.appConfig.defaultExpandedLogsView}
              options={[
                { label: t('components.app-config.interface.expanded', 'Expanded'), value: true },
                { label: t('components.app-config.interface.collapsed', 'Collapsed'), value: false },
              ]}
              value={state.expandedLogsView}
              size="sm"
              onChange={(expandedLogsView) => setState({ ...state, expandedLogsView })}
            />
          </Field>

          <Box
            backgroundColor="primary"
            borderColor="weak"
            borderStyle="solid"
            borderRadius="default"
            marginBottom={4}
            padding={2}
          >
            <FieldSet label={<Text element="h5">{t('components.app-config.logs-panel.title', 'Logs panel')}</Text>}>
              <Field label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}>
                <RadioButtonGroup
                  aria-label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}
                  data-testid={testIds.appConfig.logsPanel.wrapping}
                  options={[
                    { label: t('components.app-config.logs-panel.wrapping-disabled', 'Disabled'), value: 'off' },
                    { label: t('components.app-config.logs-panel.wrapping-enabled', 'Enabled'), value: 'on' },
                    {
                      label: t('components.app-config.logs-panel.wrapping-json', 'Enabled with JSON formatting'),
                      value: 'json',
                    },
                  ]}
                  value={!state.logs.wrapLogMessage ? 'off' : state.logs.prettifyLogMessage ? 'json' : 'on'}
                  size="sm"
                  onChange={(wrapping) =>
                    setState({
                      ...state,
                      logs: {
                        ...state.logs,
                        wrapLogMessage: wrapping !== 'off',
                        prettifyLogMessage: wrapping === 'json',
                      },
                    })
                  }
                />
              </Field>
              {!state.logs.wrapLogMessage && (
                <Field
                  label={t('components.app-config.logs-panel.columns', 'Columns for unwrapped fields')}
                  description={t(
                    'components.app-config.logs-panel.columns-description',
                    'Align displayed fields in columns when line wrapping is disabled.'
                  )}
                >
                  <RadioButtonGroup<boolean>
                    aria-label={t('components.app-config.logs-panel.columns', 'Columns for unwrapped fields')}
                    data-testid={testIds.appConfig.logsPanel.columns}
                    options={[
                      { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                      { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
                    ]}
                    value={state.logs.unwrappedColumns}
                    size="sm"
                    onChange={(unwrappedColumns) => setState({ ...state, logs: { ...state.logs, unwrappedColumns } })}
                  />
                </Field>
              )}
              <Field label={t('components.app-config.logs-panel.timestamps', 'Timestamps')}>
                <RadioButtonGroup<'ms' | 'ns' | 'off'>
                  aria-label={t('components.app-config.logs-panel.timestamps', 'Timestamps')}
                  data-testid={testIds.appConfig.logsPanel.timestamps}
                  options={[
                    { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: 'off' },
                    { label: t('components.app-config.logs-panel.milliseconds', 'Milliseconds'), value: 'ms' },
                    { label: t('components.app-config.logs-panel.nanoseconds', 'Nanoseconds'), value: 'ns' },
                  ]}
                  value={state.logs.showTime ? state.logs.timestampResolution : 'off'}
                  size="sm"
                  onChange={(resolution) =>
                    setState({
                      ...state,
                      logs: {
                        ...state.logs,
                        showTime: resolution !== 'off',
                        timestampResolution: resolution === 'off' ? state.logs.timestampResolution : resolution,
                      },
                    })
                  }
                />
              </Field>
              <Field label={t('components.app-config.logs-panel.font-size', 'Font size')}>
                <RadioButtonGroup<State['logs']['fontSize']>
                  aria-label={t('components.app-config.logs-panel.font-size', 'Font size')}
                  data-testid={testIds.appConfig.logsPanel.fontSize}
                  options={[
                    { label: t('components.app-config.logs-panel.font-default', 'Default'), value: 'default' },
                    { label: t('components.app-config.logs-panel.font-small', 'Small'), value: 'small' },
                  ]}
                  value={state.logs.fontSize}
                  size="sm"
                  onChange={(fontSize) => setState({ ...state, logs: { ...state.logs, fontSize } })}
                />
              </Field>
              <Field label={t('components.app-config.visualization.sort-order', 'Sort order')}>
                <RadioButtonGroup
                  aria-label={t('components.app-config.visualization.sort-order', 'Sort order')}
                  data-testid={testIds.appConfig.logsPanel.sortOrder}
                  options={[
                    {
                      label: t('components.app-config.visualization.newest-first', 'Newest first'),
                      value: LogsSortOrder.Descending,
                    },
                    {
                      label: t('components.app-config.visualization.oldest-first', 'Oldest first'),
                      value: LogsSortOrder.Ascending,
                    },
                  ]}
                  value={state.logs.sortOrder}
                  size="sm"
                  onChange={(sortOrder) => setState({ ...state, logs: { ...state.logs, sortOrder } })}
                />
              </Field>
              <Field label={t('components.app-config.logs-panel.details-mode', 'Details mode')}>
                <RadioButtonGroup<State['logs']['detailsMode']>
                  aria-label={t('components.app-config.logs-panel.details-mode', 'Details mode')}
                  data-testid={testIds.appConfig.logsPanel.detailsMode}
                  options={[
                    { label: t('components.app-config.logs-panel.details-inline', 'Inline'), value: 'inline' },
                    { label: t('components.app-config.logs-panel.details-sidebar', 'Sidebar'), value: 'sidebar' },
                  ]}
                  value={state.logs.detailsMode}
                  size="sm"
                  onChange={(detailsMode) => setState({ ...state, logs: { ...state.logs, detailsMode } })}
                />
              </Field>
              <Field label={t('components.app-config.visualization.syntax-highlighting', 'Syntax highlighting')}>
                <RadioButtonGroup<boolean>
                  aria-label={t('components.app-config.visualization.syntax-highlighting', 'Syntax highlighting')}
                  data-testid={testIds.appConfig.logsPanel.syntaxHighlighting}
                  options={[
                    { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                    { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
                  ]}
                  value={state.logs.syntaxHighlighting}
                  size="sm"
                  onChange={(syntaxHighlighting) => setState({ ...state, logs: { ...state.logs, syntaxHighlighting } })}
                />
              </Field>
            </FieldSet>
          </Box>

          <Box
            backgroundColor="primary"
            borderColor="weak"
            borderStyle="solid"
            borderRadius="default"
            marginBottom={4}
            padding={2}
          >
            <FieldSet label={<Text element="h5">{t('components.app-config.table-panel.title', 'Table panel')}</Text>}>
              <Field label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}>
                <RadioButtonGroup<boolean>
                  aria-label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}
                  data-testid={testIds.appConfig.tablePanel.wrapping}
                  options={[
                    { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                    { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
                  ]}
                  value={state.table.wrapText}
                  size="sm"
                  onChange={(wrapText) => setState({ ...state, table: { ...state.table, wrapText } })}
                />
              </Field>
              <Field label={t('components.app-config.visualization.sort-order', 'Sort order')}>
                <RadioButtonGroup
                  aria-label={t('components.app-config.visualization.sort-order', 'Sort order')}
                  data-testid={testIds.appConfig.tablePanel.sortOrder}
                  options={[
                    {
                      label: t('components.app-config.visualization.newest-first', 'Newest first'),
                      value: LogsSortOrder.Descending,
                    },
                    {
                      label: t('components.app-config.visualization.oldest-first', 'Oldest first'),
                      value: LogsSortOrder.Ascending,
                    },
                  ]}
                  value={state.table.sortOrder}
                  size="sm"
                  onChange={(sortOrder) => setState({ ...state, table: { ...state.table, sortOrder } })}
                />
              </Field>
            </FieldSet>
          </Box>

          <Box
            backgroundColor="primary"
            borderColor="weak"
            borderStyle="solid"
            borderRadius="default"
            marginBottom={4}
            padding={2}
          >
            <FieldSet label={<Text element="h5">{t('components.app-config.json-panel.title', 'JSON panel')}</Text>}>
              <Field label={t('components.app-config.visualization.sort-order', 'Sort order')}>
                <RadioButtonGroup
                  aria-label={t('components.app-config.visualization.sort-order', 'Sort order')}
                  data-testid={testIds.appConfig.jsonPanel.sortOrder}
                  options={[
                    {
                      label: t('components.app-config.visualization.newest-first', 'Newest first'),
                      value: LogsSortOrder.Descending,
                    },
                    {
                      label: t('components.app-config.visualization.oldest-first', 'Oldest first'),
                      value: LogsSortOrder.Ascending,
                    },
                  ]}
                  value={state.json.sortOrder}
                  size="sm"
                  onChange={(sortOrder) => setState({ ...state, json: { ...state.json, sortOrder } })}
                />
              </Field>
              <Field label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}>
                <RadioButtonGroup<boolean>
                  aria-label={t('components.app-config.logs-panel.wrapping', 'Line wrapping')}
                  data-testid={testIds.appConfig.jsonPanel.wrapping}
                  options={[
                    { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                    { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
                  ]}
                  value={state.json.wrapLogMessage}
                  size="sm"
                  onChange={(wrapLogMessage) => setState({ ...state, json: { ...state.json, wrapLogMessage } })}
                />
              </Field>
              <Field label={t('components.app-config.visualization.syntax-highlighting', 'Syntax highlighting')}>
                <RadioButtonGroup<boolean>
                  aria-label={t('components.app-config.visualization.syntax-highlighting', 'Syntax highlighting')}
                  data-testid={testIds.appConfig.jsonPanel.syntaxHighlighting}
                  options={[
                    { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                    { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
                  ]}
                  value={state.json.syntaxHighlighting}
                  size="sm"
                  onChange={(syntaxHighlighting) => setState({ ...state, json: { ...state.json, syntaxHighlighting } })}
                />
              </Field>
            </FieldSet>
          </Box>
        </FieldSet>
        <ConfigFooter
          plugin={plugin}
          jsonData={{ ...jsonData, ...(Object.keys(visualSettings).length ? { visualSettings } : {}) }}
        />
      </div>
    </FeatureFlagContext>
  );
};

export default VisualSettings;
