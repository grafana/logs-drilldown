import React from 'react';

import { css } from '@emotion/css';

import {
  FieldConfig,
  FieldConfigSource,
  formattedValueToString,
  getValueFormat,
  GrafanaTheme2,
  LogsSortOrder,
  shallowCompare,
} from '@grafana/data';
import { locationService } from '@grafana/runtime';
import {
  DeepPartial,
  FieldConfigOverridesBuilder,
  SceneComponentProps,
  sceneGraph,
  SceneObjectBase,
  SceneObjectState,
  SceneObjectUrlSyncConfig,
  SceneObjectUrlValues,
  VizConfigBuilder,
  VizPanel,
} from '@grafana/scenes';
import {
  defaultOptions,
  Options,
  pluginVersion,
} from '@grafana/schema/dist/esm/raw/composable/logstable/panelcfg/x/LogsTablePanelCfg_types.gen';
import { AdHocFilterItem, PanelContext, useStyles2 } from '@grafana/ui';

import { plugin } from '../../module';
import { addToFilters } from './Breakdowns/AddToFiltersButton';
import { NoMatchingLabelsScene } from './Breakdowns/NoMatchingLabelsScene';
import { LogOptionsScene } from './LogOptionsScene';
import { LogsListScene } from './LogsListScene';
import { ErrorType, LogsPanelError } from './LogsPanelError';
import { getLogsPanelFrame, ServiceScene } from './ServiceScene';
import { applyLogSelectionToLineFilters } from 'Components/IndexScene/LineFilter/LineFilterVariablesScene';
import { PanelMenu } from 'Components/Panels/PanelMenu';
import { reportAppInteraction, USER_EVENTS_ACTIONS, USER_EVENTS_PAGES } from 'services/analytics';
import { areArraysEqual } from 'services/comparison';
import { getVariableForLabel, isLogsIdField } from 'services/fields';
import { FilterOp, LineFilterCaseSensitive, LineFilterOp } from 'services/filterTypes';
import { logger } from 'services/logger';
import { DATAPLANE_BODY_NAME_LEGACY, DATAPLANE_LINE_NAME } from 'services/logsFrame';
import { setTableFieldOverrides, storeTableFieldConfig } from 'services/logsTable';
import { narrowLogsSortOrder, unknownToStrings } from 'services/narrowing';
import { runSceneQueries } from 'services/query';
import { setControlsExpandedStateFromLocalStorage } from 'services/scenes';
import { getBooleanLogOption, getLogsSortOrder, setDisplayedFieldsInStorage, setLogOption } from 'services/store';
import {
  copyText,
  generateLogRowShortlink,
  generateLogShortlink,
  getPermalinkLogRowFromDataFrame,
} from 'services/text';
import { getLineFiltersVariable } from 'services/variableGetters';
import { clearVariables } from 'services/variableHelpers';

// The published schema types predate these options, so they are declared here until the schema package includes them.
type LogsTableOptions = Options & {
  onClickFilterOutString?: (value: string, refId?: string) => void;
  onClickFilterString?: (value: string, refId?: string) => void;
};

interface LogsTablePanelSceneState extends SceneObjectState {
  canClearFilters?: boolean;
  emptyScene?: NoMatchingLabelsScene;
  error?: string;
  errorType?: ErrorType;
  isDisabledLineState: boolean;
  menu?: PanelMenu;
  panel?: VizPanel<Options, {}>;
  sortOrder: LogsSortOrder;
}
export class LogsTablePanelScene extends SceneObjectBase<LogsTablePanelSceneState> {
  protected _urlSync = new SceneObjectUrlSyncConfig(this, {
    keys: ['sortOrder'],
  });

  constructor(state: Partial<LogsTablePanelSceneState>) {
    super({
      ...state,
      sortOrder: getLogsSortOrder('table'),
      isDisabledLineState: false,
    });

    this.addActivationHandler(this.onActivate.bind(this));
  }

  private getPanelOptions() {
    return this.state.panel?.state.options;
  }

  private setStateFromUrl() {
    const searchParams = new URLSearchParams(locationService.getLocation().search);

    this.updateFromUrl({
      sortOrder: searchParams.get('sortOrder'),
    });
  }

  getUrlState() {
    return {
      sortOrder: JSON.stringify(this.state.sortOrder),
    };
  }

  updateFromUrl(values: SceneObjectUrlValues) {
    try {
      if (typeof values.sortOrder === 'string' && values.sortOrder) {
        const decodedSortOrder = narrowLogsSortOrder(JSON.parse(values.sortOrder));
        if (decodedSortOrder) {
          this.setState({ sortOrder: decodedSortOrder });
          this.state.panel?.setState({
            options: {
              ...this.getPanelOptions(),
              sortOrder: decodedSortOrder,
            },
          });
        }
      }
    } catch (e) {
      // URL Params can be manually changed and it will make JSON.parse() fail.
      logger.error(e, { msg: 'LogsTableScene: updateFromUrl unexpected error' });
    }
  }

  handleSortChange = (newOrder: LogsSortOrder) => {
    if (newOrder === this.state.sortOrder) {
      return;
    }
    setLogOption('sortOrder', newOrder);
    runSceneQueries(this);
    this.setState({ sortOrder: newOrder });
  };

  protected onOptionsChange(options: DeepPartial<Options>, prevOptions: DeepPartial<Options>) {
    // todo: Update after Grafana >= 13.1
    if ('wrapText' in options && 'wrapText' in prevOptions && options.wrapText !== prevOptions.wrapText) {
      setLogOption('wrapText', Boolean(options.wrapText));
    }
    if (options.sortOrder && options.sortOrder !== this.state.sortOrder) {
      this.handleSortChange(options.sortOrder);
    }
    if (options.displayedFields) {
      this.updateDisplayedFields(options.displayedFields);
    }
  }

  public onActivate() {
    this.setStateFromUrl();
    const parentScene = this.getParentScene();
    const panelBuilder = new VizConfigBuilder<LogsTableOptions, {}>('logstable', pluginVersion, () => ({
      ...defaultOptions,
      buildLinkToLogLine: this.buildLinkToLogLine,
      onClickFilterString: this.handleFilterStringClick,
      onClickFilterOutString: this.handleFilterOutStringClick,
      showCopyLogLink: true,
      sortOrder: this.state.sortOrder,
      displayedFields: parentScene.state.displayedFields,
      wrapText: getBooleanLogOption('wrapText', plugin.meta.jsonData?.visualSettings?.table?.wrapText ?? true),
    }));

    panelBuilder.setOverrides((builder: FieldConfigOverridesBuilder<FieldConfig>) => {
      setTableFieldOverrides(builder, this);
    });

    const serviceScene = sceneGraph.getAncestor(this, ServiceScene);
    const panel = new VizPanel({ ...panelBuilder.build(), title: this.getTitle(serviceScene.state.logsCount) });
    const defaultOnFieldConfigChange = panel.onFieldConfigChange.bind(panel);
    panel.onFieldConfigChange = (fieldConfigUpdate: FieldConfigSource, replace?: boolean) => {
      storeTableFieldConfig(fieldConfigUpdate, this);
      defaultOnFieldConfigChange(fieldConfigUpdate, replace);
    };

    panel.setState({
      extendPanelContext: (_, context) => this.extendLogsTableContext(context),
    });

    panel.subscribeToState((newState, prevState) => {
      if (!shallowCompare(newState.options, prevState.options)) {
        this.onOptionsChange(newState.options, prevState.options);
      }
    });

    panel.setState({
      showMenuAlways: true,
      menu: new PanelMenu({}),
      headerActions: new LogOptionsScene({
        onChangeVisualizationType: parentScene.setVisualizationType,
        visualizationType: parentScene.state.visualizationType,
      }),
    });

    this.setState({
      emptyScene: new NoMatchingLabelsScene({ clearCallback: () => clearVariables(this) }),
      panel,
    });
    setControlsExpandedStateFromLocalStorage(this.getParentScene());

    this._subs.add(
      this.getParentScene().subscribeToState((newState, prevState) => {
        const options = this.getPanelOptions();
        if (!areArraysEqual(newState.displayedFields, prevState.displayedFields)) {
          this.state.panel?.setState({
            options: {
              ...options,
              displayedFields: newState.displayedFields,
            },
          });
        }
      })
    );

    this._subs.add(
      serviceScene.subscribeToState((newState, prevState) => {
        if (newState.logsCount !== prevState.logsCount) {
          this.state.panel?.setState({
            title: this.getTitle(newState.logsCount),
          });
        }
      })
    );

    this.onLoadSyncDisplayedFieldsWithUrlColumns();

    reportAppInteraction(
      USER_EVENTS_PAGES.service_details,
      USER_EVENTS_ACTIONS.service_details.visualization_init,
      {
        viz: 'table',
      },
      true
    );
  }

  private extendLogsTableContext = (context: PanelContext) => {
    const serviceScene = sceneGraph.getAncestor(this, ServiceScene);
    context.onAddAdHocFilter = ({ value, key, operator }: AdHocFilterItem) => {
      const frame = serviceScene.state.$data?.state?.data?.series?.[0];
      const variableType = getVariableForLabel(frame, key, serviceScene);

      const operation = operator === FilterOp.Equal ? 'toggle' : 'exclude';

      addToFilters(key, value, operation, this, variableType);

      reportAppInteraction(
        USER_EVENTS_PAGES.service_details,
        USER_EVENTS_ACTIONS.service_details.logs_detail_filter_applied,
        {
          action: operation,
          filterType: variableType,
          key,
        }
      );
    };
  };
  private handleFilterStringClick = (value: string) => {
    this.applyLineFilter(value, LineFilterOp.match);
  };

  private handleFilterOutStringClick = (value: string) => {
    this.applyLineFilter(value, LineFilterOp.negativeMatch);
  };

  private applyLineFilter(value: string, operator: LineFilterOp) {
    const lineFiltersVar = getLineFiltersVariable(this);
    if (!lineFiltersVar) {
      return;
    }

    lineFiltersVar.setState({
      filters: applyLogSelectionToLineFilters(
        lineFiltersVar.state.filters,
        value,
        operator,
        LineFilterCaseSensitive.caseSensitive
      ),
    });
    reportAppInteraction(
      USER_EVENTS_PAGES.service_details,
      USER_EVENTS_ACTIONS.service_details.logs_popover_line_filter,
      {
        selectionLength: value.length,
      }
    );
  }

  private getParentScene() {
    return sceneGraph.getAncestor(this, LogsListScene);
  }

  private getTitle(logsCount: number | undefined) {
    const valueFormatter = getValueFormat('locale');
    const formattedCount = logsCount !== undefined ? valueFormatter(logsCount, 0) : undefined;
    return formattedCount !== undefined ? `Logs (${formattedValueToString(formattedCount)})` : 'Logs';
  }

  onLoadSyncDisplayedFieldsWithUrlColumns = () => {
    const searchParams = new URLSearchParams(locationService.getLocation().search);
    let urlColumns: string[] | null = [];
    try {
      urlColumns = unknownToStrings(JSON.parse(decodeURIComponent(searchParams.get('urlColumns') ?? '')));
      // If body or line is in the url columns, show the line state controls
      if (urlColumns.includes(DATAPLANE_BODY_NAME_LEGACY) || urlColumns.includes(DATAPLANE_LINE_NAME)) {
        this.setState({ isDisabledLineState: true });
      }
    } catch (e) {
      logger.error(e);
    }
    const parentModel = this.getParentScene();

    // Sync displayed fields and remove urlColumns (deprecated)
    if (urlColumns.length > 0) {
      parentModel.setState({
        displayedFields: Array.from(new Set([...urlColumns])),
      });
      locationService.partial({ urlColumns: null }, true);
    }
  };

  // Update displayed fields in the parent scene
  updateDisplayedFields = (displayedFields: string[]) => {
    const parentModel = this.getParentScene();

    if (!areArraysEqual(displayedFields, parentModel.state.displayedFields)) {
      parentModel.setState({
        displayedFields: displayedFields,
      });
      setDisplayedFieldsInStorage(this, displayedFields, true);
    }
  };

  buildLinkToLogLine = (uid: string) => {
    const parent = this.getParentScene();
    const panelState = {
      logs: {
        displayedFields: parent.state.displayedFields,
        id: uid,
        sortOrder: this.state.sortOrder,
      },
    };

    // The panel only gives us the log line's uid, so resolve its row in the logs frame to build a row-based
    // shortlink (which adds field filters + a tight time range around the line). Fall back to the current panel
    // time range if the row can't be resolved from its uid.
    const dataFrame = getLogsPanelFrame(sceneGraph.getData(this).state.data);
    const idField = dataFrame?.fields.find((field) => isLogsIdField(field.name));
    const rowIndex = idField ? idField.values.findIndex((value) => value === uid) : -1;
    const row = dataFrame && rowIndex >= 0 ? getPermalinkLogRowFromDataFrame(dataFrame, rowIndex) : null;

    const link = row
      ? generateLogRowShortlink(row, panelState)
      : generateLogShortlink('panelState', panelState, sceneGraph.getTimeRange(parent).state.value);

    copyText(link);

    return link;
  };

  public static Component = ({ model }: SceneComponentProps<LogsTablePanelScene>) => {
    const styles = useStyles2(getStyles);
    const { error, errorType, canClearFilters, panel } = model.useState();

    return (
      <div className={styles.panelWrapper}>
        {!error && panel && <panel.Component model={panel} />}
        {error && (
          <LogsPanelError
            error={error}
            errorType={errorType}
            clearFilters={canClearFilters ? () => clearVariables(model) : undefined}
            sceneRef={model}
          />
        )}
      </div>
    );
  };
}

const getStyles = (theme: GrafanaTheme2) => ({
  panelWrapper: css({
    height: '100%',
    label: 'panel-wrapper-table',
    width: '100%',
  }),
});
