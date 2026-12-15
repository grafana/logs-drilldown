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
        data.subscribeToState((data, prevData) => {
          if (
            data.data?.state === LoadingState.Done ||
            (data.data?.state === LoadingState.Streaming &&
              data.data.series.length > (prevData.data?.series.length ?? 0))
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
    this.allSeries = data.series;

    if (this.getFilter()) {
      this.state.body.setState({ children: [] });
      this.filterByString(this.getFilter());
    } else {
      this.renderSeries(data.series);
    }
  }

  // Sorting is expensive, so large sets are cut to the first series before sorting
  private renderSeries(series: DataFrame[]) {
    const sortedSeries = this.sortAndLimit(series);
    const newChildren = sortedSeries.map((frame, seriesIndex) => this.state.getLayoutChild(frame, seriesIndex));

    if (newChildren.length === 0 && this.getFilter()) {
      this.state.body.setState({ children: [buildNoResultsScene(this.getFilter(), this.clearFilter)] });
    } else {
      this.state.body.setState({ children: newChildren });
    }
    this.setState({ shownSeries: newChildren.length, totalSeries: series.length });
  }

  private sortAndLimit(series: DataFrame[]) {
    const limited = this.state.showAll ? series : series.slice(0, MAX_BREAKDOWN_PANELS);
    return sortSeries(limited, this.sortBy, this.direction);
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
    const haystack = this.allSeries.map((frame) => getLabelValue(frame));

    fuzzySearch(haystack, filter, (data) => {
      if (data && data[0]) {
        const matches = new Set(data[0]);
        this.renderSeries(this.allSeries.filter((frame) => matches.has(getLabelValue(frame))));
      } else {
        // reset search
        this.renderSeries(this.allSeries);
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
