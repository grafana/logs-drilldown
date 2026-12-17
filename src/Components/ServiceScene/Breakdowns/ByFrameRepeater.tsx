import React from 'react';

import { css } from '@emotion/css';
import { map, Observable } from 'rxjs';

import { DataFrame, LoadingState, PanelData } from '@grafana/data';
import { t, Trans } from '@grafana/i18n';
import {
  SceneComponentProps,
  SceneDataTransformer,
  SceneFlexItem,
  SceneFlexLayout,
  sceneGraph,
  SceneLayout,
  SceneObjectBase,
  SceneObjectState,
  SceneReactObject,
  VizPanel,
} from '@grafana/scenes';
import { Alert, Button } from '@grafana/ui';

import { BreakdownSearchReset } from './BreakdownSearchScene';
import { LayoutSwitcher } from './LayoutSwitcher';
import { VALUE_SUMMARY_PANEL_KEY } from './Panels/ValueSummary';
import { getLabelValue } from './SortByScene';
import { MAX_BREAKDOWN_PANELS } from './TimeSeriesLimit';
import { logger } from 'services/logger';
import { fuzzySearch } from 'services/search';
import { sortSeries } from 'services/sorting';
import { testIds } from 'services/testIds';

interface ByFrameRepeaterState extends SceneObjectState {
  body: SceneLayout;
  getLayoutChild(frame: DataFrame, frameIndex: number): SceneFlexItem;
  // Render every series instead of the first MAX_BREAKDOWN_PANELS
  showAll?: boolean;
  // Rendered and available series, for the show-all warning
  shownSeries?: number;
  totalSeries?: number;
}

export class ByFrameRepeater extends SceneObjectBase<ByFrameRepeaterState> {
  private sortBy: string;
  private direction: string;
  private allSeries: DataFrame[] = [];
  private labelValues: string[] = [];
  private sortedSeries: DataFrame[] = [];
  private isStreaming = false;
  private requestId?: string;
  // Panels are expensive, so they are created once per value and reused by search, sort and show all
  private childrenByValue = new Map<string, SceneFlexItem>();
  private getFilter: () => string;
  public constructor({
    direction,
    getFilter,
    sortBy,
    ...state
  }: ByFrameRepeaterState & { direction: string; getFilter: () => string; sortBy: string }) {
    super({ showAll: false, shownSeries: 0, totalSeries: 0, ...state });

    this.sortBy = sortBy;
    this.direction = direction;
    this.getFilter = getFilter;

    this.addActivationHandler(() => {
      const data = sceneGraph.getData(this);

      this._subs.add(
        data.subscribeToState((data) => {
          // Compare with what was last rendered: series are appended in place, so prevData shares the array
          if (
            data.data?.state === LoadingState.Done ||
            (data.data?.state === LoadingState.Streaming &&
              (data.data.request?.requestId !== this.requestId || data.data.series.length > this.labelValues.length))
          ) {
            this.performRepeat(data.data);
          }
        })
      );

      if (data.state.data) {
        this.performRepeat(data.state.data);
      }
    });
  }

  public sort = (sortBy: string, direction: string) => {
    const data = sceneGraph.getData(this);
    this.sortBy = sortBy;
    this.direction = direction;
    if (data.state.data) {
      this.performRepeat(data.state.data);
    }
  };

  private performRepeat(data: PanelData) {
    const wasStreaming = this.isStreaming;
    const sameRequest = data.request?.requestId === this.requestId;
    this.isStreaming = data.state === LoadingState.Streaming;
    this.requestId = data.request?.requestId;
    // The opt-in applies to one query only; the toggle re-renders the same request
    if (!sameRequest && this.state.showAll) {
      this.setState({ showAll: false });
    }

    // combineResponses appends to the same array while streaming, so a length change counts too
    const seriesChanged = data.series !== this.allSeries || data.series.length !== this.labelValues.length;
    if (seriesChanged) {
      this.allSeries = data.series;
      this.labelValues = data.series.map((frame) => getLabelValue(frame));
    }
    // Children hold their frame: keep them only while the same request streams, so panels don't flash or go stale
    const continuesStream = this.isStreaming && wasStreaming && sameRequest;
    if (!continuesStream && (seriesChanged || wasStreaming)) {
      this.childrenByValue.clear();
    }
    this.sortedSeries = this.sortAndLimit(this.allSeries);

    if (this.getFilter()) {
      this.state.body.setState({ children: [] });
      this.filterByString(this.getFilter());
    } else {
      this.renderSeries(this.sortedSeries, this.allSeries.length);
    }
  }

  private getChild(frame: DataFrame, seriesIndex: number) {
    const value = getLabelValue(frame);
    let child = this.childrenByValue.get(value);
    if (!child) {
      child = this.state.getLayoutChild(frame, seriesIndex);
      this.childrenByValue.set(value, child);
    }
    return child;
  }

  private renderSeries(series: DataFrame[], total: number) {
    const children = series.map((frame, seriesIndex) => this.getChild(frame, seriesIndex));

    if (children.length === 0 && this.getFilter()) {
      this.state.body.setState({ children: [buildNoResultsScene(this.getFilter(), this.clearFilter)] });
    } else {
      this.state.body.setState({ children });
    }
    this.setState({ shownSeries: children.length, totalSeries: total });
  }

  // Sorting is expensive, so large sets are cut to the first series before sorting, and streaming updates are not sorted
  private sortAndLimit(series: DataFrame[]) {
    const limited = this.state.showAll ? series : series.slice(0, MAX_BREAKDOWN_PANELS);
    return this.isStreaming ? limited : sortSeries(limited, this.sortBy, this.direction);
  }

  // Matches keep the existing order and panels, only matches beyond the rendered series are added and sorted
  private renderMatches(matches: Set<string>) {
    const rendered = this.sortedSeries.filter((frame) => matches.has(getLabelValue(frame)));
    const renderedValues = new Set(this.sortedSeries.map((frame) => getLabelValue(frame)));
    const unrendered = this.allSeries.filter(
      (_, i) => !renderedValues.has(this.labelValues[i]) && matches.has(this.labelValues[i])
    );
    const extra = unrendered.slice(0, Math.max(MAX_BREAKDOWN_PANELS - rendered.length, 0));
    const matched = [...rendered, ...extra];
    const series = extra.length && !this.isStreaming ? sortSeries(matched, this.sortBy, this.direction) : matched;

    this.renderSeries(series, rendered.length + unrendered.length);
  }

  public toggleShowAll = () => {
    this.setState({ showAll: !this.state.showAll });
    const data = sceneGraph.getData(this).state.data;
    if (data) {
      this.performRepeat(data);
    }
  };

  filterByString = (filter: string) => {
    // Search every series, not only the rendered ones
    fuzzySearch(this.labelValues, filter, (data) => {
      if (data && data[0]) {
        this.renderMatches(new Set(data[0]));
      } else {
        // reset search, and the show all opt-in with it
        if (this.state.showAll) {
          this.setState({ showAll: false });
          this.sortedSeries = this.sortAndLimit(this.allSeries);
        }
        this.renderSeries(this.sortedSeries, this.allSeries.length);
      }

      this.filterSummaryChart(data);
    });
  };

  /**
   * Filters the summary panel rendered above the breakdown panels by adding a transformation to the panel
   * @param data
   * @private
   */
  private filterSummaryChart(data: string[][]) {
    const layoutSwitcher = sceneGraph.getAncestor(this, LayoutSwitcher);

    if (layoutSwitcher) {
      const singleGraphParent = sceneGraph.findAllObjects(
        layoutSwitcher,
        (obj) => obj.isActive && obj.state.key === VALUE_SUMMARY_PANEL_KEY
      );
      if (singleGraphParent[0] instanceof SceneFlexLayout) {
        const panel = sceneGraph.findDescendents(singleGraphParent[0], VizPanel)[0];
        if (panel instanceof VizPanel) {
          panel.setState({
            $data: new SceneDataTransformer({
              transformations: [() => limitFramesByName(data[0])],
            }),
          });
        } else {
          logger.warn('filterSummaryChart: VizPanel not found', { typeofPanel: typeof panel });
        }
      } else {
        logger.warn('filterSummaryChart: SceneFlexItem not found', { typeofGraphParent: typeof singleGraphParent });
      }
    }
  }

  public clearFilter = () => {
    this.publishEvent(new BreakdownSearchReset(), true);
  };

  public static Component = ({ model }: SceneComponentProps<ByFrameRepeater>) => {
    const { body, showAll, shownSeries, totalSeries } = model.useState();
    const isLimited = totalSeries !== undefined && totalSeries > MAX_BREAKDOWN_PANELS;

    return (
      <>
        {isLimited && (
          <Alert
            data-testid={testIds.breakdowns.common.seriesLimitAlert}
            severity={showAll ? 'warning' : 'info'}
            title={
              showAll
                ? t(
                    'components.service-scene.breakdowns.by-frame-repeater.showing-all-title',
                    'Showing all {{total}} values. This might slow down or freeze your browser.',
                    { total: totalSeries }
                  )
                : t(
                    'components.service-scene.breakdowns.by-frame-repeater.showing-first-title',
                    'Showing the first {{shown}} of {{total}} values.',
                    { shown: shownSeries, total: totalSeries }
                  )
            }
          >
            {!showAll && (
              <div className={styles.alertMessage}>
                {t(
                  'components.service-scene.breakdowns.by-frame-repeater.show-all-warning',
                  'Showing all {{total}} may freeze your browser.',
                  { total: totalSeries }
                )}
              </div>
            )}
            <Button
              data-testid={testIds.breakdowns.common.toggleShowAllSeries}
              variant={showAll ? 'secondary' : 'destructive'}
              size="sm"
              onClick={model.toggleShowAll}
            >
              {showAll
                ? t('components.service-scene.breakdowns.by-frame-repeater.show-fewer', 'Show fewer')
                : t('components.service-scene.breakdowns.by-frame-repeater.show-all', 'Show all {{total}}', {
                    total: totalSeries,
                  })}
            </Button>
          </Alert>
        )}
        <body.Component model={body} />
      </>
    );
  };
}

function buildNoResultsScene(filter: string, clearFilter: () => void) {
  return new SceneFlexLayout({
    children: [
      new SceneFlexItem({
        body: new SceneReactObject({
          reactNode: (
            <div className={styles.alertContainer}>
              <Alert title="" severity="info" className={styles.noResultsAlert}>
                <Trans
                  i18nKey="components.service-scene.breakdowns.by-frame-repeater.no-values-found"
                  values={{ filter }}
                >
                  No values found matching &ldquo;{'{{filter}}'}&rdquo;
                </Trans>
                <Button className={styles.clearButton} onClick={clearFilter}>
                  <Trans i18nKey="components.service-scene.breakdowns.by-frame-repeater.clear-filter">
                    Clear filter
                  </Trans>
                </Button>
              </Alert>
            </div>
          ),
        }),
      }),
    ],
    direction: 'row',
  });
}

const styles = {
  alertMessage: css({
    marginBottom: '0.5rem',
  }),
  alertContainer: css({
    alignItems: 'center',
    display: 'flex',
    flexGrow: 1,
    justifyContent: 'center',
  }),
  clearButton: css({
    marginLeft: '1.5rem',
  }),
  noResultsAlert: css({
    flexGrow: 0,
    minWidth: '30vw',
  }),
};

export function limitFramesByName(matches: string[]) {
  return (source: Observable<DataFrame[]>) => {
    return source.pipe(
      map((frames) => {
        if (!matches || !matches.length) {
          return frames;
        }
        let newFrames: DataFrame[] = [];
        frames.forEach((f) => {
          const label = getLabelValue(f);
          if (matches.includes(label)) {
            newFrames.push(f);
          }
        });
        return newFrames;
      })
    );
  };
}
