export const testIds = {
  queryCode: {
    toggle: 'data-testid query-code-toggle',
    editor: 'data-testid query-code-editor',
    run: 'data-testid query-code-run',
    reload: 'data-testid query-code-reload',
    validation: 'data-testid query-code-validation',
    preview: 'data-testid query-code-preview',
    previewToggle: 'data-testid query-code-preview-toggle',
    explore: 'data-testid query-code-explore',
  },
  appConfig: {
    apiKey: 'data-testid ac-api-key',
    apiUrl: 'data-testid ac-api-url',
    container: 'data-testid ac-container',
    visualSettings: 'data-testid ac-visual-settings',
    defaultTimeRangeEnabled: 'data-testid ac-default-time-range-enabled',
    defaultTimeRangeFrom: 'data-testid ac-default-time-range-from',
    defaultTimeRangeTo: 'data-testid ac-default-time-range-to',
    defaultVisualizationType: 'data-testid ac-default-visualization-type',
    defaultSortOrder: 'data-testid ac-default-sort-order',
    defaultExpandedLogsView: 'data-testid ac-default-expanded-logs-view',
    interval: 'data-testid ac-interval-input',
    logsVolume: {
      collapsed: 'data-testid ac-logs-volume-collapsed',
    },
    logsPanel: {
      wrapping: 'data-testid ac-logs-panel-wrapping',
      columns: 'data-testid ac-logs-panel-columns',
      timestamps: 'data-testid ac-logs-panel-timestamps',
      fontSize: 'data-testid ac-logs-panel-font-size',
      detailsMode: 'data-testid ac-logs-panel-details-mode',
      syntaxHighlighting: 'data-testid ac-logs-panel-syntax-highlighting',
    },
    tablePanel: {
      wrapping: 'data-testid ac-table-panel-wrapping',
    },
    jsonPanel: {
      wrapping: 'data-testid ac-json-panel-wrapping',
      syntaxHighlighting: 'data-testid ac-json-panel-syntax-highlighting',
    },
    submit: 'data-testid ac-submit-form',
    defaultColumns: {
      labels: {
        key: 'data-testid ac-dc-label-name-input',
        value: 'ac-dc-labels-value-input',
      },
    },
  },
  breakdowns: {
    common: {
      displayVolumeLabel: 'data-testid display-volume-label',
      displayVolumeToggle: 'data-testid display-volume-toggle',
      filterButton: 'data-testid filter-button',
      filterButtonGroup: 'data-testid filter-button-group',
      filterNumericPopover: {
        cancelButton: 'data-testid filter-numeric-cancel',
        inputGreaterThan: 'data-testid filter-numeric-gt',
        inputGreaterThanInclusive: 'data-testid filter-numeric-gte',
        inputGreaterThanUnit: 'data-testid filter-numeric-gtu',
        inputLessThan: 'data-testid filter-numeric-lt',
        inputLessThanInclusive: 'data-testid filter-numeric-lte',

        inputLessThanUnit: 'data-testid filter-numeric-ltu',
        removeButton: 'data-testid filter-numeric-remove',
        submitButton: 'data-testid filter-numeric-submit',
      },
      filterSelect: 'data-testid filter-select',
      layoutSwitcher: 'data-testid layout-switcher',
      /** Primary CTAs that drill into label/field value breakdown (Labels & Fields tabs). */
      selectValueBreakdown: 'data-testid breakdown-select-value',
      sortByDirection: 'data-testid SortBy direction',
      sortByFunction: 'data-testid SortBy function',
      toolbar: 'data-testid breakdown-toolbar',
    },
    labelFieldSearch: 'data-testid search-label-field',
    fields: {
      extractFieldsLabel: 'data-testid extract-fields-label',
      extractFieldsToggle: 'data-testid extract-fields-toggle',
    },
    labels: {},
  },
  exploreServiceDetails: {
    copyUrl: 'data-testid copy-url',
    buttonFilterExclude: 'data-testid button-filter-exclude',
    buttonFilterInclude: 'data-testid button-filter-include',
    buttonRemovePattern: 'data-testid button-remove-pattern',
    openExplore: 'data-testid open-explore',
    searchLogs: 'data-testid search-logs',
    showLabelsIcon: 'icon-tag-alt',
    tabFields: 'data-testid tab-fields',
    tabLabels: 'data-testid tab-labels',
    tabLogs: 'data-testid tab-logs',
    tabPatterns: 'data-testid tab-patterns',
  },
  exploreServiceSearch: {
    search: 'data-testid search-services',
  },
  header: {
    filters: 'data-testid exploration-filters',
    pluginHeaderToolbar: 'data-testid plugin-header-toolbar',
    pluginInfoButton: 'data-testid plugin-info-button',
    refreshPicker: 'data-testid RefreshPicker run button',
  },

  index: {
    welcomeBanner: 'data-testid welcome-banner',
    addNewLabelTab: 'data-testid Tab Add label tab',
    aggregatedMetricsMenu: 'data-testid aggregated-metrics-menu',
    aggregatedMetricsToggle: 'data-testid aggregated-metrics-toggle',
    header: {
      showLogsButton: 'data-testid Show logs header',
    },
    searchLabelValueInput: 'data-testid search-services-input',
    selectServiceButton: 'data-testid button-select-service',
    serviceSelection: (labelName: string, labelValue: string) =>
      `data-testid service-selection-${encodeURIComponent(labelName)}:${encodeURIComponent(labelValue)}`,
  },

  logsVolume: {
    fieldSelect: 'data-testid logs-volume-field-select',
    viewSwitch: 'data-testid logs-volume-view-switch',
  },
  logsPanelHeader: {
    condenseLogs: 'data-testid Panel menu item Condense logs view',
    expandLogs: 'data-testid Panel menu item Expand logs view',
    header: 'data-testid Panel header Logs',
    menu: 'data-testid Panel menu Logs',
    radio: 'data-testid radio-button',
    visualizationType: 'data-testid logs-visualization-type',
  },
  logsQueryFooter: {
    details: 'data-testid logs-query-footer-details',
    footer: 'data-testid logs-query-footer',
  },
  patterns: {
    buttonExcludedPattern: 'data-testid button-excluded-pattern',
    buttonIncludedPattern: 'data-testid button-included-pattern',
    smallCell: 'data-testid patterns-small-cell',
    tableWrapper: 'data-testid table-wrapper',
  },
  table: {
    inspectLine: 'data-testid inspect',
    rawLogLine: 'data-testid raw-log-line',
    wrapper: 'data-testid table-wrapper',
  },
  variables: {
    combobox: {},
    datasource: {
      label: 'data-testid Dashboard template variables submenu Label Data source',
    },
    lineFilters: {
      addButton: 'data-testid line-filter-add',
      row: (keyLabel: string) => `data-testid line-filter-row-${keyLabel}`,
      operator: 'data-testid line-filter-operator',
      includeButton: 'data-testid line-filter-include',
      excludeButton: 'data-testid line-filter-exclude',
      regexToggle: 'data-testid line-filter-regex-toggle',
      caseSensitivityToggle: 'data-testid line-filter-case-sensitivity-toggle',
      clearButton: 'data-testid line-filter-clear',
      removeButton: 'data-testid line-filter-remove',
    },
    levels: {
      inputWrap: 'data-testid detected_level filter variable',
    },
    serviceName: {
      label: 'data-testid Dashboard template variables submenu Label Labels',
    },
  },
};
