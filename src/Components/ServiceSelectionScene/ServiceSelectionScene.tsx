import React from 'react';

import { css } from '@emotion/css';
import { debounce } from 'lodash';

import {
  AdHocVariableFilter,
  DashboardCursorSync,
  DataFrame,
  dateTime,
  GrafanaTheme2,
  LoadingState,
  LogRowModel,
  TimeRange,
} from '@grafana/data';
import { t } from '@grafana/i18n';
import { locationService } from '@grafana/runtime';
import {
  AdHocFiltersVariable,
  behaviors,
  DataSourceVariable,
  PanelBuilders,
  SceneComponentProps,
  SceneCSSGridItem,
  SceneCSSGridLayout,
  sceneGraph,
  SceneObjectBase,
  SceneObjectState,
  SceneQueryRunner,
  SceneVariableSet,
  VizPanel,
} from '@grafana/scenes';
import { VariableHide } from '@grafana/schema';
import {
  DrawStyle,
  Field,
  LegendDisplayMode,
  PanelContext,
  SeriesVisibilityChangeMode,
  StackingMode,
  useStyles2,
} from '@grafana/ui';

import { AddLabelToFiltersHeaderActionScene } from './AddLabelToFiltersHeaderActionScene';
import { ConfigureVolumeError } from './ConfigureVolumeError';
import { FavoriteServiceHeaderActionScene } from './FavoriteServiceHeaderActionScene';
import { NoServiceSearchResults } from './NoServiceSearchResults';
import { NoServiceVolume } from './NoServiceVolume';
import { goToLabelDrillDownLink, SelectServiceButton } from './SelectServiceButton';
import { ServiceSelectionPaginationScene } from './ServiceSelectionPaginationScene';
import { ServiceSelectionTabsScene } from './ServiceSelectionTabsScene';
import { IndexScene, showLogsButtonSceneKey } from 'Components/IndexScene/IndexScene';
import { ShowLogsButtonScene } from 'Components/IndexScene/ShowLogsButtonScene';
import { ToolbarScene } from 'Components/IndexScene/ToolbarScene';
import { LoadSearchScene } from 'Components/SavedSearches/LoadSearchScene';
import { ServiceFieldSelector } from 'Components/ServiceScene/Breakdowns/FieldSelector';
import { getFeatureFlag } from 'featureFlags/openFeature';
import { reportAppInteraction, USER_EVENTS_ACTIONS, USER_EVENTS_PAGES } from 'services/analytics';
import { areArraysEqual } from 'services/comparison';
import { CustomConstantVariable } from 'services/CustomConstantVariable';
import { escapeLabelValueInExactSelector } from 'services/extensions/scenesMethods';
import { LabelType } from 'services/fieldsTypes';
import { FieldFilter, FilterOp, LineFilterCaseSensitive, LineFilterOp, LineFilterType } from 'services/filterTypes';
import { getLevelLabelsFromSeries, toggleLevelVisibility } from 'services/levels';
import { getMetadataService } from 'services/metadata';
import { getDrillDownIndexLink, pushUrlHandler } from 'services/navigate';
import { getQueryRunner, getSceneQueryRunner, setLevelColorOverrides, UNKNOWN_LEVEL_LOGS } from 'services/panel';
import {
  buildDataQuery,
  buildVolumeQuery,
  renderLogQLLabelFilters,
  unwrapWildcardSearch,
  wrapWildcardSearch,
} from 'services/query';
import { getQueryRunnerFromChildren } from 'services/scenes';
import { addTabToLocalStorage, getFavoriteLabelValuesFromStorage, getServiceSelectionPageCount } from 'services/store';
import { generateLinkFromFilters, getLogLinePermalinkFilterParams, resolveRowTimeRangeForSharing } from 'services/text';
import {
  clearServiceSelectionSearchVariable,
  getAggregatedMetricsVariable,
  getDataSourceVariable,
  getLabelsVariable,
  getLabelsVariableReplica,
  getServiceSelectionPrimaryLabel,
  getServiceSelectionSearchVariable,
  setServiceSelectionPrimaryLabelKey,
} from 'services/variableGetters';
import {
  DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS,
  EXPLORATION_DS,
  LEVEL_VARIABLE_VALUE,
  SERVICE_NAME,
  SERVICE_UI_LABEL,
  VAR_AGGREGATED_METRICS,
  VAR_LABELS_REPLICA,
  VAR_LABELS_REPLICA_EXPR,
  VAR_PRIMARY_LABEL,
  VAR_PRIMARY_LABEL_EXPR,
  VAR_PRIMARY_LABEL_SEARCH,
} from 'services/variables';

// Don't export AGGREGATED_SERVICE_NAME, we want to rename things so the rest of the application is agnostic to how we got the services
const AGGREGATED_SERVICE_NAME = '__aggregated_metric__';

//@todo make start date user configurable, currently hardcoded for experimental cloud release
export const AGGREGATED_METRIC_START_DATE = dateTime('2024-08-30', 'YYYY-MM-DD');

interface ServiceSelectionSceneState extends SceneObjectState {
  // Logs volume API response as dataframe with SceneQueryRunner
  $data: SceneQueryRunner;
  // The body of the component
  body: SceneCSSGridLayout;
  // Pagination options
  countPerPage: number;
  currentPage: number;
  initialLabel?: string;
  loadSearch?: LoadSearchScene;
  paginationScene?: ServiceSelectionPaginationScene;

  // Show logs of a certain level for a given service
  serviceLevel: Map<string, string[]>;
  showPopover: boolean;
  tabs?: ServiceSelectionTabsScene;
}

function renderPrimaryLabelFilters(filters: AdHocVariableFilter[]): string {
  if (filters.length) {
    const filter = filters[0];
    return `${filter.key}${filter.operator}\`${filter.value}\``;
  }

  return '';
}

const primaryLabelUrlKey = 'var-primary_label';
const datasourceUrlKey = 'var-ds';

export class ServiceSelectionScene extends SceneObjectBase<ServiceSelectionSceneState> {
  // Note: We intentionally do NOT register a SceneObjectUrlSyncConfig for `var-primary_label`
  // Registering it on this scene as well makes scenes@7 UniqueUrlKeyMapper add `var-primary_label-2` to the URL (@grafana/scenes#1395)

  constructor(state: Partial<ServiceSelectionSceneState>) {
    super({
      $data: getSceneQueryRunner({
        queries: [],
        runQueriesMode: 'manual',
      }),
      $variables: new SceneVariableSet({
        variables: [
          // Service search variable — `label` is the draft search string for the combobox (must start empty).
          new CustomConstantVariable({
            hide: VariableHide.hideVariable,
            label: '',
            name: VAR_PRIMARY_LABEL_SEARCH,
            skipUrlSync: true,
            value: '.+',
          }),
          // variable that stores if aggregated metrics are supported for the query
          new CustomConstantVariable({
            hide: VariableHide.hideLabel,
            label: '',
            name: VAR_AGGREGATED_METRICS,
            options: [
              {
                label: SERVICE_NAME,
                value: SERVICE_NAME,
              },
              {
                label: AGGREGATED_SERVICE_NAME,
                value: AGGREGATED_SERVICE_NAME,
              },
            ],
            skipUrlSync: true,
            value: SERVICE_NAME,
          }),
          // The active tab expression, hidden variable
          new AdHocFiltersVariable({
            expressionBuilder: (filters) => {
              return renderPrimaryLabelFilters(filters);
            },
            filters: [
              {
                key: getSelectedTabFromUrl().key ?? state.initialLabel ?? SERVICE_NAME,
                operator: '=~',
                value: '.+',
              },
            ],
            hide: VariableHide.hideLabel,
            name: VAR_PRIMARY_LABEL,
          }),
          new AdHocFiltersVariable({
            datasource: EXPLORATION_DS,
            // Emit a leading `, ` only when there are filters, so callers can append the
            // expression directly to a stream selector without producing a dangling comma
            // (an empty replica would otherwise yield `{foo=`bar` , }` and break log context).
            expressionBuilder: (filters) => {
              const expr = renderLogQLLabelFilters(filters);
              return expr ? `, ${expr}` : '';
            },
            filters: [],
            hide: VariableHide.hideVariable,
            key: 'adhoc_service_filter_replica',
            layout: 'vertical',
            name: VAR_LABELS_REPLICA,
            skipUrlSync: true,
          }),
        ],
      }),
      body: new SceneCSSGridLayout({ children: [] }),
      // pagination
      countPerPage: getServiceSelectionPageCount() ?? 20,
      currentPage: 1,
      loadSearch: new LoadSearchScene(),
      serviceLevel: new Map<string, string[]>(),

      showPopover: false,
      ...state,
    });

    this.addActivationHandler(this.onActivate.bind(this));
  }

  public static Component = ({ model }: SceneComponentProps<ServiceSelectionScene>) => {
    const styles = useStyles2(getStyles);
    const { $data, body, loadSearch, paginationScene, tabs } = model.useState();
    const { data } = $data.useState();
    const selectedTab = model.getSelectedTab();

    const serviceStringVariable = getServiceSelectionSearchVariable(model);
    const { label: searchLabel } = serviceStringVariable.useState();
    const hasSearch = Boolean(searchLabel?.length);

    const { labelsByVolume, labelsToQuery } = model.getLabels(data?.series);
    const isLogVolumeLoading =
      data?.state === LoadingState.Loading || data?.state === LoadingState.Streaming || data === undefined;
    const volumeApiError = $data.state.data?.state === LoadingState.Error;

    const onSearchChange = (serviceName?: string) => {
      // Keep label in sync on every keystroke so the controlled Combobox matches typing; debounced handler updates value/query.
      getServiceSelectionSearchVariable(model).setState({ label: serviceName ?? '' });
      model.onSearchServicesChange(serviceName);
    };

    const filterLabel = model.formatPrimaryLabelForUI();
    let customValue = serviceStringVariable.getValue().toString();
    if (customValue === '.+') {
      customValue = '';
    }
    const customLabel = unwrapWildcardSearch(customValue);

    return (
      <div className={styles.container}>
        <div className={styles.bodyWrapper}>
          <div className={styles.tabsWrapper}>
            {tabs && <tabs.Component model={tabs} />}
            {loadSearch && (
              <div className={styles.tabsButtons}>
                <loadSearch.Component model={loadSearch} />
              </div>
            )}
          </div>
          <Field className={styles.searchField}>
            <div className={styles.searchWrapper}>
              <ServiceFieldSelector
                initialFilter={{
                  icon: 'filter',
                  label: customLabel,
                  value: customValue,
                }}
                isLoading={isLogVolumeLoading}
                value={hasSearch ? searchLabel || customLabel : undefined}
                onChange={(serviceName) => onSearchChange(serviceName)}
                selectOption={(value: string) => {
                  goToLabelDrillDownLink(selectedTab, value, model);
                }}
                label={filterLabel}
                options={
                  labelsToQuery?.map((serviceName) => ({
                    label: serviceName,
                    value: serviceName,
                  })) ?? []
                }
              />
              {!isLogVolumeLoading && (
                <span className={styles.searchPaginationWrap}>
                  {paginationScene && (
                    <ServiceSelectionPaginationScene.PageCount
                      model={paginationScene}
                      totalCount={labelsToQuery.length}
                    />
                  )}
                  {paginationScene && (
                    <ServiceSelectionPaginationScene.Component
                      model={paginationScene}
                      totalCount={labelsToQuery.length}
                    />
                  )}
                </span>
              )}
            </div>
          </Field>
          {/** If we don't have any servicesByVolume, volume endpoint is probably not enabled */}
          {!isLogVolumeLoading && volumeApiError && <ConfigureVolumeError />}
          {!isLogVolumeLoading && !volumeApiError && hasSearch && !labelsByVolume?.length && <NoServiceSearchResults />}
          {!isLogVolumeLoading && !volumeApiError && !hasSearch && !labelsByVolume?.length && (
            <NoServiceVolume labelName={selectedTab} />
          )}
          {!(!isLogVolumeLoading && volumeApiError) && (
            <div className={styles.body}>
              <body.Component model={body} />
              <div className={styles.headingWrapper}>
                {paginationScene && (
                  <ServiceSelectionPaginationScene.Component
                    totalCount={labelsToQuery.length}
                    model={paginationScene}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // We could also run model.setState in component, but it is recommended to implement the state-modifying methods in the scene object
  onSearchServicesChange = debounce((primaryLabelSearch?: string) => {
    // Set search variable
    const searchVar = getServiceSelectionSearchVariable(this);

    const newSearchString = primaryLabelSearch ? wrapWildcardSearch(primaryLabelSearch) : '.+';
    if (newSearchString !== searchVar.state.value) {
      searchVar.setState({
        label: primaryLabelSearch ?? '',
        value: primaryLabelSearch ? wrapWildcardSearch(primaryLabelSearch) : '.+',
      });
    }

    const primaryLabelVar = getServiceSelectionPrimaryLabel(this);
    const filter = primaryLabelVar.state.filters[0];

    // Update primary label with search string
    if (wrapWildcardSearch(searchVar.state.value.toString()) !== filter.value) {
      primaryLabelVar.setState({
        filters: [
          {
            ...filter,
            value: wrapWildcardSearch(searchVar.state.value.toString()),
          },
        ],
      });
    }

    this.setState({
      currentPage: 1,
    });

    reportAppInteraction(
      USER_EVENTS_PAGES.service_selection,
      USER_EVENTS_ACTIONS.service_selection.search_services_changed,
      {
        searchQuery: primaryLabelSearch,
      }
    );
  }, 500);

  addDatasourceChangeToBrowserHistory(newDs: string) {
    const location = locationService.getLocation();
    const search = new URLSearchParams(location.search);
    const dsUrl = search.get(datasourceUrlKey);
    if (dsUrl && newDs !== dsUrl) {
      const currentUrl = location.pathname + location.search;
      search.set(datasourceUrlKey, newDs);
      const newUrl = location.pathname + '?' + search.toString();
      if (currentUrl !== newUrl) {
        pushUrlHandler(newUrl);
      }
    }
  }

  /**
   * Attempting to add any change to the primary label variable (i.e. the selected tab) as a browser history event
   * @param newKey
   * @param replace
   */
  addLabelChangeToBrowserHistory(newKey: string, replace = false) {
    const { key: primaryLabelRaw, location, search } = getSelectedTabFromUrl();
    if (primaryLabelRaw) {
      const primaryLabelSplit = primaryLabelRaw?.split('|');
      const keyInUrl = primaryLabelSplit?.[0];

      if (keyInUrl !== newKey) {
        primaryLabelSplit[0] = newKey;
        search.set(primaryLabelUrlKey, primaryLabelSplit.join('|'));
        const currentUrl = location.pathname + location.search;
        const newUrl = location.pathname + '?' + search.toString();
        if (currentUrl !== newUrl) {
          if (replace) {
            locationService.replace(newUrl);
          } else {
            pushUrlHandler(newUrl);
          }
        }
      }
    }
  }

  getSelectedTab() {
    return getServiceSelectionPrimaryLabel(this).state.filters[0]?.key;
  }

  selectDefaultLabelTab() {
    // Need to update the history before the state with replace instead of push, or we'll get invalid services saved to url state after changing datasource
    const dsUID = getDataSourceVariable(this).getValue().toString();
    const defaultLabel = getMetadataService().getDefaultLabelForDS(dsUID) ?? SERVICE_NAME;
    this.addLabelChangeToBrowserHistory(defaultLabel, true);
    this.setSelectedTab(defaultLabel, 'auto');
  }

  setSelectedTab(labelName: string, type: 'auto' | 'manual' = 'manual') {
    if (type === 'manual') {
      addTabToLocalStorage(getDataSourceVariable(this).getValue().toString(), labelName);

      this.setState({
        body: new SceneCSSGridLayout({ children: [] }),
        countPerPage: getServiceSelectionPageCount() ?? 20,
        currentPage: 1,
      });
    }

    // clear active search
    clearServiceSelectionSearchVariable(this);

    // Update the primary label variable
    setServiceSelectionPrimaryLabelKey(labelName, this);

    // Report interaction
    reportAppInteraction(USER_EVENTS_PAGES.service_selection, USER_EVENTS_ACTIONS.service_selection.add_new_tab, {
      newTab: labelName,
      type,
    });
  }

  // Creates a layout with timeseries panel
  buildServiceLayout(
    primaryLabelName: string,
    primaryLabelValue: string,
    serviceLabelVar: CustomConstantVariable,
    primaryLabelVar: AdHocFiltersVariable,
    datasourceVar: DataSourceVariable
  ) {
    const headerActions = [];

    if (this.isAggregatedMetricsActive()) {
      headerActions.push(new SelectServiceButton({ labelName: primaryLabelName, labelValue: primaryLabelValue }));
    } else {
      headerActions.push(
        new AddLabelToFiltersHeaderActionScene({
          name: primaryLabelName,
          value: primaryLabelValue,
        })
      );
      headerActions.push(new SelectServiceButton({ labelName: primaryLabelName, labelValue: primaryLabelValue }));
    }
    const panel = PanelBuilders.timeseries()
      .setOption('annotations', { multiLane: true })
      // If service was previously selected, we show it in the title
      .setTitle(primaryLabelValue)
      .setData(
        getQueryRunner(
          [
            buildDataQuery(this.getMetricExpression(primaryLabelValue, serviceLabelVar, primaryLabelVar), {
              legendFormat: `{{${LEVEL_VARIABLE_VALUE}}}`,
              refId: `ts-${primaryLabelValue}`,
              step: serviceLabelVar.state.value === AGGREGATED_SERVICE_NAME ? '10s' : undefined,
            }),
          ],
          { runQueriesMode: 'manual' }
        )
      )
      .setCustomFieldConfig('stacking', { mode: StackingMode.Normal })
      .setCustomFieldConfig('fillOpacity', 100)
      .setCustomFieldConfig('lineWidth', 0)
      .setCustomFieldConfig('pointSize', 0)
      .setCustomFieldConfig('drawStyle', DrawStyle.Bars)
      .setUnit('short')
      .setOverrides(setLevelColorOverrides)
      .setOption('legend', {
        calcs: ['sum'],
        displayMode: LegendDisplayMode.Table,
        placement: 'right',
        showLegend: true,
      })
      .setHeaderActions([
        new FavoriteServiceHeaderActionScene({
          ds: datasourceVar.getValue()?.toString() ?? '',
          labelName: primaryLabelName,
          labelValue: primaryLabelValue,
        }),
        ...headerActions,
      ])
      .build();

    panel.setState({
      extendPanelContext: (_, context) =>
        this.extendTimeSeriesLegendBus(primaryLabelName, primaryLabelValue, context, panel),
    });

    const cssGridItem = new SceneCSSGridItem({
      $behaviors: [new behaviors.CursorSync({ key: 'serviceCrosshairSync', sync: DashboardCursorSync.Crosshair })],
      body: panel,
    });

    cssGridItem.addActivationHandler(() => {
      const runner = getQueryRunnerFromChildren(cssGridItem)[0];
      // If the query runner has already ran, the scene must be cached, don't re-run as the volume query will be triggered which will execute another panel query
      if (runner.state.data?.state !== LoadingState.Done) {
        this.runPanelQuery(cssGridItem);
      }
    });

    return cssGridItem;
  }

  isAggregatedMetricsActive() {
    const toolbar = this.getQueryOptionsToolbar();
    return !toolbar?.state.options.aggregatedMetrics.disabled && toolbar?.state.options.aggregatedMetrics.active;
  }

  getLevelFilterForService = (service: string) => {
    let serviceLevels = this.state.serviceLevel.get(service) || [];
    if (serviceLevels.length === 0) {
      return '';
    }
    const filters = serviceLevels.map((level) => {
      if (level === UNKNOWN_LEVEL_LOGS) {
        level = '';
      }
      return `${LEVEL_VARIABLE_VALUE}=\`${level}\``;
    });
    return ` | ${filters.join(' or ')} `;
  };

  hasDefaultColumnsSet() {
    const indexScene = sceneGraph.getAncestor(this, IndexScene);
    return indexScene.state.defaultColumnsRecords !== undefined;
  }

  getDefaultColumns(labelName: string, labelValue: string): string[] {
    const indexScene = sceneGraph.getAncestor(this, IndexScene);
    const records = indexScene.state.defaultColumnsRecords;
    if (records) {
      // The service selection logs query only has a single label, so any record with more than one label is too specific
      const matchingRecord = records.find(
        (r) => r.labels.length === 1 && r.labels.every((l) => l.key === labelName && l.value === labelValue)
      );
      return matchingRecord?.columns ?? [];
    }

    return [];
  }

  // Creates a layout with logs panel
  buildServiceLogsLayout = (labelName: string, labelValue: string) => {
    const levelFilter = this.getLevelFilterForService(labelValue);

    const backendDisplayedFields = this.getDefaultColumns(labelName, labelValue);

    const onClickFilterString = (lineFilter: string) => {
      reportAppInteraction(
        USER_EVENTS_PAGES.service_selection,
        USER_EVENTS_ACTIONS.service_selection.logs_popover_line_filter
      );
      goToLog(
        [],
        [
          {
            key: LineFilterCaseSensitive.caseInsensitive.toString(),
            operator: LineFilterOp.match,
            value: lineFilter,
          },
        ]
      );
    };

    const goToLog = (fields: FieldFilter[], lineFilters: LineFilterType[] = [], timeRange?: TimeRange) => {
      const labels = [
        {
          key: labelName,
          operator: FilterOp.Equal,
          type: LabelType.Indexed,
          value: labelValue,
        },
      ];

      const link = generateLinkFromFilters(
        getDrillDownIndexLink(labelName, labelValue),
        { labels, fields, lineFilters },
        timeRange
      );
      window.open(link, '_blank');
    };

    const goToLogLine = (log: LogRowModel) => {
      reportAppInteraction(
        USER_EVENTS_PAGES.service_selection,
        USER_EVENTS_ACTIONS.service_selection.go_to_log_line_clicked
      );
      const { fields } = getLogLinePermalinkFilterParams(log);
      const timeRange = resolveRowTimeRangeForSharing(log);
      goToLog(fields, [], timeRange);
    };

    const goToSimilarLogs = (log: LogRowModel) => {
      reportAppInteraction(
        USER_EVENTS_PAGES.service_selection,
        USER_EVENTS_ACTIONS.service_selection.show_similar_logs_clicked
      );
      const { fields } = getLogLinePermalinkFilterParams(log);
      goToLog(fields);
    };

    const cssGridItem = new SceneCSSGridItem({
      $behaviors: [new behaviors.CursorSync({ sync: DashboardCursorSync.Off })],
      body: PanelBuilders.logs()
        // Hover header set to true removes unused header padding, displaying more logs
        .setHoverHeader(true)
        .setData(
          getQueryRunner(
            [
              buildDataQuery(this.getLogExpression(labelName, labelValue, levelFilter), {
                maxLines: 100,
                refId: `logs-${labelValue}`,
              }),
            ],
            {
              runQueriesMode: 'manual',
            }
          )
        )
        .setTitle(labelValue)
        .setOption('showTime', true)
        .setOption('enableLogDetails', false)
        .setOption('fontSize', 'small')
        .setOption('displayedFields', backendDisplayedFields)
        .setOption('onClickFilterString', onClickFilterString)
        .setOption('showLogContextToggle', true)
        .setOption('logLineMenuCustomItems', [
          {
            divider: true,
          },
          {
            label: t('components.service-selection-scene.logs-panel.show-similar-logs', 'Show similar logs'),
            onClick: goToSimilarLogs,
          },
          {
            label: t('components.service-selection-scene.logs-panel.go-to-log-line', 'Go to log line'),
            onClick: goToLogLine,
          },
        ])
        .build(),
    });

    cssGridItem.addActivationHandler(() => {
      const runner = getQueryRunnerFromChildren(cssGridItem)[0];
      // If the query runner has already ran, the scene must be cached, don't re-run as the volume query will be triggered which will execute another panel query
      if (runner.state.data?.state !== LoadingState.Done) {
        this.runPanelQuery(cssGridItem);
      }
    });

    return cssGridItem;
  };

  formatPrimaryLabelForUI() {
    const selectedTab = this.getSelectedTab();
    return selectedTab === SERVICE_NAME ? SERVICE_UI_LABEL : selectedTab;
  }

  private setVolumeQueryRunner() {
    const dsUID = getDataSourceVariable(this).getValue()?.toString();
    const selectedTab = this.getSelectedTab();

    const defaultLabelValues = getMetadataService().getDefaultLabelValuesForDS(dsUID, selectedTab);

    this.setState({
      $data: getSceneQueryRunner({
        queries:
          defaultLabelValues && defaultLabelValues.length > 0
            ? []
            : [
                buildVolumeQuery(
                  `{${VAR_PRIMARY_LABEL_EXPR}${VAR_LABELS_REPLICA_EXPR}}`,
                  'volume',
                  this.getSelectedTab()
                ),
              ],
        runQueriesMode: 'manual',
      }),
    });

    // Need to re-init any subscriptions since we changed the query runner
    this.subscribeToVolume();
  }

  private doVariablesNeedSync() {
    const labelsVarPrimary = getLabelsVariable(this);
    const labelsVarReplica = getLabelsVariableReplica(this);

    const activeTab = this.getSelectedTab();
    const filteredFilters = labelsVarPrimary.state.filters.filter((f) => f.key !== activeTab);

    return { filters: filteredFilters, needsSync: !areArraysEqual(filteredFilters, labelsVarReplica.state.filters) };
  }

  private syncVariables() {
    const labelsVarReplica = getLabelsVariableReplica(this);

    const { filters, needsSync } = this.doVariablesNeedSync();
    if (needsSync) {
      labelsVarReplica.setState({ filters });
    }
  }

  private onActivate() {
    this.fixRequiredUrlParams();

    // Sync initial state from primary labels to local replica
    this.syncVariables();

    // Clear existing volume data on activate or we'll show stale cached data, potentially from a different datasource
    this.setVolumeQueryRunner();

    // Subscribe to primary labels for further updates
    this.subscribeToPrimaryLabelsVariable();

    // Subscribe to variables replica
    this.subscribeToLabelFilterChanges();

    // Subscribe to tab changes (primary label)
    this.subscribeToActiveTabVariable(getServiceSelectionPrimaryLabel(this));

    if (this.state.$data.state.data?.state !== LoadingState.Done) {
      this.runVolumeOnActivate();
    }

    // Update labels on time range change
    this.subscribeToTimeRange();

    // Update labels on datasource change
    this.subscribeToDatasource();

    this.subscribeToAggregatedMetricToggle();

    this.subscribeToAggregatedMetricVariable();
  }

  private runVolumeOnActivate() {
    if (this.isTimeRangeTooEarlyForAggMetrics()) {
      this.onUnsupportedAggregatedMetricTimeRange();
      if (this.state.$data.state.data?.state !== LoadingState.Done) {
        this.runVolumeQuery();
      }
    } else {
      this.onSupportedAggregatedMetricTimeRange();
      if (this.state.$data.state.data?.state !== LoadingState.Done) {
        this.runVolumeQuery();
      }
    }
  }

  private subscribeToAggregatedMetricToggle() {
    this._subs.add(
      this.getQueryOptionsToolbar()?.subscribeToState((newState, prevState) => {
        if (newState.options.aggregatedMetrics.userOverride !== prevState.options.aggregatedMetrics.userOverride) {
          this.runVolumeQuery(true);
        }
      })
    );
  }

  private subscribeToDatasource() {
    // Keep the variable active so the picker's Strict Mode remount can't wipe the listener below
    this._subs.add(getDataSourceVariable(this).activate());
    this._subs.add(
      getDataSourceVariable(this).subscribeToState((newState) => {
        this.setState({
          body: new SceneCSSGridLayout({ children: [] }),
          tabs: undefined,
        });
        this.addDatasourceChangeToBrowserHistory(newState.value.toString());
        // Select the default label for the new data source before running the volume query,
        // so we don't query using the previous data source's selected label.
        this.selectDefaultLabelTab();
        this.setVolumeQueryRunner();
        this.runVolumeQuery(true);
      })
    );
  }

  private subscribeToActiveTabVariable(primaryLabelVar: AdHocFiltersVariable) {
    this._subs.add(
      primaryLabelVar.subscribeToState((newState, prevState) => {
        if (newState.filterExpression !== prevState.filterExpression) {
          const newKey = newState.filters[0].key;
          this.addLabelChangeToBrowserHistory(newKey);
          // Need to tear down volume query runner to select other labels, as we need the selected tab to parse the volume response
          const { needsSync } = this.doVariablesNeedSync();
          if (needsSync) {
            this.syncVariables();
          } else {
            this.runVolumeQuery(true);
          }
        }
      })
    );
  }

  /**
   * agg metrics need parser and unwrap, have to tear down and rebuild panels when the variable changes
   * @private
   */
  private subscribeToAggregatedMetricVariable() {
    this._subs.add(
      getAggregatedMetricsVariable(this).subscribeToState((newState, prevState) => {
        if (newState.value !== prevState.value) {
          // Clear the body panels
          this.setState({
            body: new SceneCSSGridLayout({ children: [] }),
          });
          // And re-init with the new query
          this.updateBody(true);
        }
      })
    );
  }

  private subscribeToPrimaryLabelsVariable() {
    const labelsVarPrimary = getLabelsVariable(this);
    this._subs.add(
      labelsVarPrimary.subscribeToState((newState, prevState) => {
        // If the user has added a label name
        if (newState._wip?.key && newState._wip?.key !== prevState._wip?.key && newState.filters.length === 0) {
          this.setSelectedTab(newState._wip.key, 'auto');
        }

        if (!areArraysEqual(newState.filters, prevState.filters)) {
          this.syncVariables();
        }
      })
    );
  }

  private subscribeToLabelFilterChanges() {
    const labelsVar = getLabelsVariableReplica(this);
    this._subs.add(
      labelsVar.subscribeToState((newState, prevState) => {
        if (!areArraysEqual(newState.filters, prevState.filters)) {
          this.runVolumeQuery(true);
        }
      })
    );
  }

  private subscribeToVolume() {
    this._subs.add(
      this.state.$data.subscribeToState((newState, prevState) => {
        // update body if the data is done loading, and the dataframes have changed
        if (
          newState.data?.state === LoadingState.Done &&
          !areArraysEqual(prevState?.data?.series, newState?.data?.series)
        ) {
          this.updateBody(true);
        }
      })
    );
  }

  private subscribeToTimeRange() {
    this._subs.add(
      sceneGraph.getTimeRange(this).subscribeToState(() => {
        if (this.isTimeRangeTooEarlyForAggMetrics()) {
          this.onUnsupportedAggregatedMetricTimeRange();
        } else {
          this.onSupportedAggregatedMetricTimeRange();
        }
        this.runVolumeQuery();
      })
    );
  }

  /**
   * If the user copies a partial URL we want to prevent throwing runtime errors or running invalid queries, so we set the default tab which will trigger updates to the primary_label
   * @private
   */
  private fixRequiredUrlParams() {
    // If the selected tab is not in the URL, set the default
    const { key } = getSelectedTabFromUrl();
    if (!key) {
      this.selectDefaultLabelTab();
    }
  }

  private isTimeRangeTooEarlyForAggMetrics(): boolean {
    const timeRange = sceneGraph.getTimeRange(this);
    return timeRange.state.value.from.isBefore(dateTime(AGGREGATED_METRIC_START_DATE));
  }

  private onUnsupportedAggregatedMetricTimeRange() {
    const toolbar = this.getQueryOptionsToolbar();
    toolbar?.setState({
      options: {
        aggregatedMetrics: {
          ...toolbar?.state.options.aggregatedMetrics,
          disabled: true,
        },
      },
    });
  }

  private getQueryOptionsToolbar() {
    const indexScene = sceneGraph.getAncestor(this, IndexScene);
    return indexScene.state.controls?.find((control) => control instanceof ToolbarScene) as ToolbarScene | undefined;
  }

  private onSupportedAggregatedMetricTimeRange() {
    const toolbar = this.getQueryOptionsToolbar();
    toolbar?.setState({
      options: {
        aggregatedMetrics: {
          ...toolbar?.state.options.aggregatedMetrics,
          disabled: false,
        },
      },
    });
  }

  /**
   * Executes the Volume API call
   * @param resetQueryRunner - optional param which will replace the query runner state with a new instantiation
   * @private
   */
  private runVolumeQuery(resetQueryRunner = false) {
    if (resetQueryRunner) {
      this.setVolumeQueryRunner();
    }

    this.updateAggregatedMetricVariable();
    this.state.$data.runQueries();
  }

  private updateAggregatedMetricVariable() {
    const serviceLabelVar = getAggregatedMetricsVariable(this);
    const labelsVar = getLabelsVariable(this);
    if (
      (!this.isTimeRangeTooEarlyForAggMetrics() || !getFeatureFlag('exploreLogsAggregatedMetrics')) &&
      this.isAggregatedMetricsActive()
    ) {
      serviceLabelVar.changeValueTo(AGGREGATED_SERVICE_NAME);

      // Hide combobox and reset filters if aggregated metrics is enabled
      labelsVar.setState({
        filters: [],
        hide: VariableHide.hideVariable,
      });

      // Hide the show logs button
      const showLogsButton = sceneGraph.findByKeyAndType(this, showLogsButtonSceneKey, ShowLogsButtonScene);
      showLogsButton.setState({ hidden: true });
    } else {
      serviceLabelVar.changeValueTo(SERVICE_NAME);
      // Show combobox if not aggregated metrics
      labelsVar.setState({
        hide: VariableHide.dontHide,
      });
      serviceLabelVar.changeValueTo(SERVICE_NAME);

      // Show the show logs button
      const showLogsButton = sceneGraph.findByKeyAndType(this, showLogsButtonSceneKey, ShowLogsButtonScene);
      showLogsButton.setState({ hidden: false });
    }
  }

  private updateTabs() {
    if (!this.state.tabs) {
      this.setState({
        tabs: new ServiceSelectionTabsScene(),
      });
    }
  }

  private getGridItems(): SceneCSSGridItem[] {
    return this.state.body.state.children as SceneCSSGridItem[];
  }

  private getVizPanel(child: SceneCSSGridItem) {
    return child.state.body instanceof VizPanel ? child.state.body : undefined;
  }

  /**
   * Runs logs/volume panel queries if lazy loaded grid item is active
   * @param child
   * @private
   */
  private runPanelQuery(child: SceneCSSGridItem) {
    if (child.isActive) {
      const queryRunners = getQueryRunnerFromChildren(child);
      if (queryRunners.length === 1) {
        const queryRunner = queryRunners[0];
        const query = queryRunner.state.queries[0];

        // If the scene was cached, the time range will still be the same as what was executed in the query
        const requestTimeRange = queryRunner.state.data?.timeRange;
        const sceneTimeRange = sceneGraph.getTimeRange(this);
        const fromDiff = requestTimeRange
          ? Math.abs(sceneTimeRange.state.value.from.diff(requestTimeRange?.from, 's'))
          : Infinity;
        const toDiff = requestTimeRange
          ? Math.abs(sceneTimeRange.state.value.to.diff(requestTimeRange?.to, 's'))
          : Infinity;

        const interpolated = sceneGraph.interpolate(this, query.expr);
        // If we haven't already run this exact same query, run it
        if (queryRunner.state.key !== interpolated || fromDiff > 0 || toDiff > 0) {
          queryRunner.setState({
            key: interpolated,
          });
          queryRunner.runQueries();
        }
      }
    }
  }

  public updateBody(runQueries = false) {
    const { labelsToQuery } = this.getLabels(this.state.$data.state.data?.series);
    const selectedTab = this.getSelectedTab();
    this.updateTabs();

    if (!this.state.paginationScene) {
      this.setState({
        paginationScene: new ServiceSelectionPaginationScene({}),
      });
    }

    // If no services are to be queried, clear the body
    if (!labelsToQuery || labelsToQuery.length === 0) {
      this.state.body.setState({ children: [] });
    } else {
      // If we have services to query, build the layout with the services. Children is an array of layouts for each service (1 row with 2 columns - timeseries and logs panel)
      const newChildren: SceneCSSGridItem[] = [];
      const existingChildren = this.getGridItems();
      const aggregatedMetricsVariable = getAggregatedMetricsVariable(this);
      const primaryLabelVar = getServiceSelectionPrimaryLabel(this);
      const datasourceVariable = getDataSourceVariable(this);

      const start = (this.state.currentPage - 1) * this.state.countPerPage;
      const end = start + this.state.countPerPage;

      for (const primaryLabelValue of labelsToQuery.slice(start, end)) {
        const existing = existingChildren.filter((child) => {
          const vizPanel = this.getVizPanel(child);
          return vizPanel?.state.title === primaryLabelValue;
        });

        if (existing.length === 2) {
          // If we already have grid items for this service, move them over to the new array of children, this will preserve their queryRunners, preventing duplicate queries from getting run
          newChildren.push(existing[0], existing[1]);

          if (existing[0].isActive && runQueries) {
            this.runPanelQuery(existing[0]);
          }

          if (existing[1].isActive && runQueries) {
            this.runPanelQuery(existing[1]);
          }
        } else {
          const newChildTs = this.buildServiceLayout(
            selectedTab,
            primaryLabelValue,
            aggregatedMetricsVariable,
            primaryLabelVar,
            datasourceVariable
          );
          const newChildLogs = this.buildServiceLogsLayout(selectedTab, primaryLabelValue);
          // for each service, we create a layout with timeseries and logs panel
          newChildren.push(newChildTs, newChildLogs);
        }
      }

      this.state.body.setState({
        autoRows: '200px',
        children: newChildren,
        isLazy: true,
        md: {
          columnGap: 1,
          rowGap: 1,
          templateColumns: '1fr',
        },
        templateColumns: 'repeat(auto-fit, minmax(350px, 1fr) minmax(300px, calc(70vw - 100px)))',
      });
    }
  }

  /**
   * Redraws service logs after toggling level visibility.
   */
  private updateServiceLogs(labelName: string, labelValue: string) {
    if (!this.state.body) {
      this.updateBody();
      return;
    }
    const { labelsToQuery } = this.getLabels(this.state.$data.state.data?.series);
    const serviceIndex = labelsToQuery?.indexOf(labelValue);
    if (serviceIndex === undefined || serviceIndex < 0) {
      return;
    }
    let newChildren = [...this.getGridItems()];
    newChildren.splice(serviceIndex * 2 + 1, 1, this.buildServiceLogsLayout(labelName, labelValue));
    this.state.body.setState({ children: newChildren });
  }

  private getLogExpression(labelName: string, labelValue: string, levelFilter: string) {
    if (getFeatureFlag('kubernetesLogsDrilldown')) {
      if (this.hasDefaultColumnsSet()) {
        const matchingCols = this.getDefaultColumns(labelName, labelValue);
        if (matchingCols.length > 0) {
          return `{${labelName}=\`${labelValue}\`${VAR_LABELS_REPLICA_EXPR} }${levelFilter} ${DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS}`;
        } else {
          return `{${labelName}=\`${labelValue}\`${VAR_LABELS_REPLICA_EXPR} }${levelFilter}`;
        }
      } else {
        // We could still be waiting for API response, so we have to assume that
        return `{${labelName}=\`${labelValue}\`${VAR_LABELS_REPLICA_EXPR} }${levelFilter} ${DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS}`;
      }
    } else {
      return `{${labelName}=\`${labelValue}\`${VAR_LABELS_REPLICA_EXPR} }${levelFilter}`;
    }
  }

  private getMetricExpression(
    labelValue: string,
    serviceLabelVar: CustomConstantVariable,
    primaryLabelVar: AdHocFiltersVariable
  ) {
    const filter = primaryLabelVar.state.filters[0];
    if (serviceLabelVar.state.value === AGGREGATED_SERVICE_NAME) {
      if (filter.key === SERVICE_NAME) {
        return `sum by (${LEVEL_VARIABLE_VALUE}) (sum_over_time({${AGGREGATED_SERVICE_NAME}=\`${labelValue}\` } | logfmt | unwrap count [$__auto]))`;
      } else {
        return `sum by (${LEVEL_VARIABLE_VALUE}) (sum_over_time({${AGGREGATED_SERVICE_NAME}=~\`.+\` } | logfmt | ${filter.key}=\`${labelValue}\` | unwrap count [$__auto]))`;
      }
    }

    return `sum by (${LEVEL_VARIABLE_VALUE}) (count_over_time({ ${filter.key}=\"${escapeLabelValueInExactSelector(
      labelValue
    )}\"${VAR_LABELS_REPLICA_EXPR} } [$__auto]))`;
  }

  private extendTimeSeriesLegendBus = (
    labelName: string,
    labelValue: string,
    context: PanelContext,
    panel: VizPanel
  ) => {
    const originalOnToggleSeriesVisibility = context.onToggleSeriesVisibility;

    context.onToggleSeriesVisibility = (level: string | string[] | null, mode: SeriesVisibilityChangeMode) => {
      originalOnToggleSeriesVisibility?.(level, mode);

      if (level == null) {
        return;
      }
      const levelsToToggle = Array.isArray(level) ? level : [level];
      const allLevels = getLevelLabelsFromSeries(panel.state.$data?.state.data?.series ?? []);
      let nextLevels: string[] = this.state.serviceLevel.get(labelValue) ?? [];

      if (Array.isArray(level) && mode === SeriesVisibilityChangeMode.ToggleSelection) {
        // For multi-select payloads, treat the whole selection as one action to avoid collapsing to the last label.
        nextLevels = areArraysEqual(nextLevels, levelsToToggle) ? [] : levelsToToggle;
      } else {
        for (const lv of levelsToToggle) {
          nextLevels = toggleLevelVisibility(lv, nextLevels, mode, allLevels);
        }
      }
      this.state.serviceLevel.set(labelValue, nextLevels);

      this.updateServiceLogs(labelName, labelValue);
    };
  };

  private getLabels(series?: DataFrame[]) {
    const dsString = getDataSourceVariable(this).getValue()?.toString();
    const selectedTab = this.getSelectedTab();

    const defaultLabelValues = getMetadataService().getDefaultLabelValuesForDS(dsString, selectedTab);
    const defaultValues = defaultLabelValues && defaultLabelValues.length ? defaultLabelValues : undefined;

    const labelsByVolume: string[] = defaultValues ?? series?.[0]?.fields?.[0]?.values ?? [];
    const searchString = getServiceSelectionSearchVariable(this).getValue();
    const labelsToQuery = createListOfLabelsToQuery(labelsByVolume, dsString, String(searchString), selectedTab);

    return { labelsByVolume, labelsToQuery: labelsToQuery };
  }
}

// Create a list of services to query:
// 1. Filters provided services by searchString
// 2. Gets favoriteServicesToQuery from localStorage and filters them by searchString
// 3. Orders them correctly
function createListOfLabelsToQuery(services: string[], ds: string, searchString: string, labelName: string) {
  if (!services?.length) {
    return [];
  }

  if (searchString === '.+') {
    searchString = '';
  }

  const favoriteServicesToQuery = getFavoriteLabelValuesFromStorage(ds, labelName).filter(
    (service) => service.toLowerCase().includes(searchString.toLowerCase()) && services.includes(service)
  );

  // Deduplicate
  return Array.from(new Set([...favoriteServicesToQuery, ...services]));
}

function getSelectedTabFromUrl() {
  const location = locationService.getLocation();
  const search = new URLSearchParams(location.search);
  const primaryLabelRaw = search.get(primaryLabelUrlKey);
  const primaryLabelSplit = primaryLabelRaw?.split('|');
  const key = primaryLabelSplit?.[0];
  return { key, location, search };
}

function getStyles(theme: GrafanaTheme2) {
  return {
    body: css({
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      // Hack to select internal div
      'section > div[class$="panel-content"]': css({
        // A components withing the Logs viz sets contain, which creates a new containing block that is not body which breaks the popover menu
        contain: 'none',
        // Prevent overflow from spilling out of parent container
        overflow: 'auto',
      }),
    }),
    bodyWrapper: css({
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      paddingTop: theme.spacing(0.5),
    }),
    tabsWrapper: css({
      position: 'relative',
    }),
    tabsButtons: css({
      [theme.breakpoints.down('md')]: {
        position: 'static',
        justifyContent: 'flex-start',
        marginTop: theme.spacing(1),
      },
      alignItems: 'center',
      display: 'flex',
      gap: theme.spacing(1),
      position: 'absolute',
      right: 0,
      bottom: theme.spacing(0.75),
    }),
    container: css({
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      position: 'relative',
    }),
    header: css({
      position: 'absolute',
      right: 0,
      top: '4px',
      zIndex: 2,
    }),
    headingWrapper: css({
      marginTop: theme.spacing(1),
    }),
    loadingText: css({
      margin: 0,
    }),
    searchField: css({
      marginTop: theme.spacing(1),
      position: 'relative',
    }),
    searchPaginationWrap: css({
      [theme.breakpoints.down('md')]: {
        marginTop: theme.spacing(1),
        width: '100%',
      },
      alignItems: 'center',
      display: 'flex',
      flex: '1 0 auto',
      flexWrap: 'wrap',
      label: 'search-pagination-wrap',
    }),
    searchWrapper: css({
      [theme.breakpoints.down('md')]: {
        alignItems: 'flex-start',
        flexDirection: 'column',
      },
      alignItems: 'center',
      display: 'flex',
      flexWrap: 'wrap',
      label: 'search-wrapper',
    }),
  };
}
