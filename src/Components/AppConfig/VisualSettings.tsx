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

type State = {
  defaultDetailsMode: 'inline' | 'sidebar';
  defaultExpandedLogsView: boolean;
  defaultFontSize: 'default' | 'small';
  defaultJSONSortOrder: LogsSortOrder;
  defaultJSONSyntaxHighlighting: boolean;
  defaultJSONWrapLogMessage: boolean;
  defaultPrettifyLogMessage: boolean;
  defaultShowTime: boolean;
  defaultSortOrder: LogsSortOrder;
  defaultSyntaxHighlighting: boolean;
  defaultTableSortOrder: LogsSortOrder;
  defaultTableWrapText: boolean;
  defaultTimestampResolution: 'ms' | 'ns';
  defaultUnwrappedColumns: boolean;
  defaultVisualizationType: LogsVisualizationType;
  defaultWrapLogMessage: boolean;
};

const VisualSettings = ({ plugin }: PluginConfigPageProps<AppPluginMeta<JsonData>>) => {
  const { jsonData } = plugin.meta;
  const initialState: State = {
    defaultVisualizationType: jsonData?.defaultVisualizationType ?? 'logs',
    defaultExpandedLogsView: jsonData?.defaultExpandedLogsView ?? false,
    defaultWrapLogMessage: jsonData?.defaultWrapLogMessage ?? false,
    defaultPrettifyLogMessage: jsonData?.defaultPrettifyLogMessage ?? false,
    defaultUnwrappedColumns: jsonData?.defaultUnwrappedColumns ?? false,
    defaultShowTime: jsonData?.defaultShowTime ?? true,
    defaultTimestampResolution: jsonData?.defaultTimestampResolution ?? 'ms',
    defaultFontSize: jsonData?.defaultFontSize ?? 'default',
    defaultSortOrder: jsonData?.defaultSortOrder ?? LogsSortOrder.Descending,
    defaultDetailsMode: jsonData?.defaultDetailsMode ?? 'inline',
    defaultSyntaxHighlighting: jsonData?.defaultSyntaxHighlighting ?? true,
    defaultTableWrapText: jsonData?.defaultTableWrapText ?? true,
    defaultTableSortOrder: jsonData?.defaultTableSortOrder ?? LogsSortOrder.Descending,
    defaultJSONSortOrder: jsonData?.defaultJSONSortOrder ?? LogsSortOrder.Descending,
    defaultJSONWrapLogMessage: jsonData?.defaultJSONWrapLogMessage ?? true,
    defaultJSONSyntaxHighlighting: jsonData?.defaultJSONSyntaxHighlighting ?? false,
  };
  const [state, setState] = useState<State>(initialState);

  const changedPanelDefaults = Object.fromEntries(
    getObjectKeys(state)
      .filter((key) => state[key] !== initialState[key])
      .map((key) => [key, state[key]])
  );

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
              value={state.defaultVisualizationType}
              size="sm"
              onChange={(defaultVisualizationType) => setState({ ...state, defaultVisualizationType })}
            />
          </Field>

          <Field
            label={t('components.app-config.expanded-logs-view.title', 'Expanded logs view')}
            description={t(
              'components.app-config.expanded-logs-view.description',
              'Expand the logs panel to fill the screen in Logs, Table, and JSON views. Saved browser preferences take precedence. Does not affect embedded logs.'
            )}
          >
            <RadioButtonGroup<boolean>
              aria-label={t('components.app-config.expanded-logs-view.title', 'Expanded logs view')}
              data-testid={testIds.appConfig.defaultExpandedLogsView}
              options={[
                { label: t('components.app-config.logs-panel.enabled', 'Enabled'), value: true },
                { label: t('components.app-config.logs-panel.disabled', 'Disabled'), value: false },
              ]}
              value={state.defaultExpandedLogsView}
              size="sm"
              onChange={(defaultExpandedLogsView) => setState({ ...state, defaultExpandedLogsView })}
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
                  value={!state.defaultWrapLogMessage ? 'off' : state.defaultPrettifyLogMessage ? 'json' : 'on'}
                  size="sm"
                  onChange={(wrapping) =>
                    setState({
                      ...state,
                      defaultWrapLogMessage: wrapping !== 'off',
                      defaultPrettifyLogMessage: wrapping === 'json',
                    })
                  }
                />
              </Field>
              {!state.defaultWrapLogMessage && (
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
                    value={state.defaultUnwrappedColumns}
                    size="sm"
                    onChange={(defaultUnwrappedColumns) => setState({ ...state, defaultUnwrappedColumns })}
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
                  value={state.defaultShowTime ? state.defaultTimestampResolution : 'off'}
                  size="sm"
                  onChange={(resolution) =>
                    setState({
                      ...state,
                      defaultShowTime: resolution !== 'off',
                      defaultTimestampResolution: resolution === 'off' ? state.defaultTimestampResolution : resolution,
                    })
                  }
                />
              </Field>
              <Field label={t('components.app-config.logs-panel.font-size', 'Font size')}>
                <RadioButtonGroup<State['defaultFontSize']>
                  aria-label={t('components.app-config.logs-panel.font-size', 'Font size')}
                  data-testid={testIds.appConfig.logsPanel.fontSize}
                  options={[
                    { label: t('components.app-config.logs-panel.font-default', 'Default'), value: 'default' },
                    { label: t('components.app-config.logs-panel.font-small', 'Small'), value: 'small' },
                  ]}
                  value={state.defaultFontSize}
                  size="sm"
                  onChange={(defaultFontSize) => setState({ ...state, defaultFontSize })}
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
                  value={state.defaultSortOrder}
                  size="sm"
                  onChange={(defaultSortOrder) => setState({ ...state, defaultSortOrder })}
                />
              </Field>
              <Field label={t('components.app-config.logs-panel.details-mode', 'Details mode')}>
                <RadioButtonGroup<State['defaultDetailsMode']>
                  aria-label={t('components.app-config.logs-panel.details-mode', 'Details mode')}
                  data-testid={testIds.appConfig.logsPanel.detailsMode}
                  options={[
                    { label: t('components.app-config.logs-panel.details-inline', 'Inline'), value: 'inline' },
                    { label: t('components.app-config.logs-panel.details-sidebar', 'Sidebar'), value: 'sidebar' },
                  ]}
                  value={state.defaultDetailsMode}
                  size="sm"
                  onChange={(defaultDetailsMode) => setState({ ...state, defaultDetailsMode })}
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
                  value={state.defaultSyntaxHighlighting}
                  size="sm"
                  onChange={(defaultSyntaxHighlighting) => setState({ ...state, defaultSyntaxHighlighting })}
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
                  value={state.defaultTableWrapText}
                  size="sm"
                  onChange={(defaultTableWrapText) => setState({ ...state, defaultTableWrapText })}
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
                  value={state.defaultTableSortOrder}
                  size="sm"
                  onChange={(defaultTableSortOrder) => setState({ ...state, defaultTableSortOrder })}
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
                  value={state.defaultJSONSortOrder}
                  size="sm"
                  onChange={(defaultJSONSortOrder) => setState({ ...state, defaultJSONSortOrder })}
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
                  value={state.defaultJSONWrapLogMessage}
                  size="sm"
                  onChange={(defaultJSONWrapLogMessage) => setState({ ...state, defaultJSONWrapLogMessage })}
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
                  value={state.defaultJSONSyntaxHighlighting}
                  size="sm"
                  onChange={(defaultJSONSyntaxHighlighting) => setState({ ...state, defaultJSONSyntaxHighlighting })}
                />
              </Field>
            </FieldSet>
          </Box>
        </FieldSet>
        <ConfigFooter plugin={plugin} jsonData={{ ...jsonData, ...changedPanelDefaults }} />
      </div>
    </FeatureFlagContext>
  );
};

export default VisualSettings;
