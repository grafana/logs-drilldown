import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { DataFrame, FieldType, getDefaultTimeRange, LoadingState, toDataFrame } from '@grafana/data';
import { SceneDataNode, SceneFlexItem, SceneFlexLayout, SceneReactObject } from '@grafana/scenes';

import { ByFrameRepeater } from './ByFrameRepeater';
import { LayoutSwitcher } from './LayoutSwitcher';
import { getLabelValue } from './SortByScene';
import { MAX_BREAKDOWN_PANELS } from './TimeSeriesLimit';
import { testIds } from 'services/testIds';

jest.mock('services/logger', () => ({ logger: { error: jest.fn(), info: jest.fn(), warn: jest.fn() } }));

const TOTAL = MAX_BREAKDOWN_PANELS + 50;

// Zero-padded so alphabetical order equals creation order
const name = (i: number) => `value-${String(i).padStart(4, '0')}`;

const buildFrame = (label: string): DataFrame =>
  toDataFrame({
    fields: [
      { name: 'Time', type: FieldType.time, values: [1, 2] },
      { labels: { service: label }, name: 'Value', type: FieldType.number, values: [1, 2] },
    ],
  });

const buildSeries = (count: number) => Array.from({ length: count }, (_, i) => buildFrame(name(i)));

function setup(series: DataFrame[], { direction = 'asc' } = {}) {
  let filter = '';
  const body = new SceneFlexLayout({ children: [] });
  const repeater = new ByFrameRepeater({
    body,
    direction,
    getFilter: () => filter,
    getLayoutChild: (frame) =>
      new SceneFlexItem({
        body: new SceneReactObject({ reactNode: <div data-testid="panel" /> }),
        key: getLabelValue(frame),
      }),
    sortBy: 'alphabetical',
  });
  // filterByString looks for a LayoutSwitcher ancestor
  new LayoutSwitcher({
    $data: new SceneDataNode({ data: { series, state: LoadingState.Done, timeRange: getDefaultTimeRange() } }),
    active: 'grid',
    layouts: [new SceneFlexItem({ body: repeater })],
    options: [],
  });
  repeater.activate();

  const keys = () => body.state.children.map((child) => child.state.key);
  const search = (query: string) => {
    filter = query;
    repeater.filterByString(query);
  };
  return { body, keys, repeater, search };
}

describe('ByFrameRepeater', () => {
  it('renders every series when there are no more than the cap', () => {
    const { keys, repeater } = setup(buildSeries(MAX_BREAKDOWN_PANELS));

    expect(keys()).toHaveLength(MAX_BREAKDOWN_PANELS);
    expect(repeater.state).toMatchObject({ shownSeries: MAX_BREAKDOWN_PANELS, totalSeries: MAX_BREAKDOWN_PANELS });
  });

  it('renders only the first series above the cap, not the top ones by sort', () => {
    const { keys, repeater } = setup(buildSeries(TOTAL), { direction: 'desc' });

    expect(keys()).toHaveLength(MAX_BREAKDOWN_PANELS);
    expect(keys()).toContain(name(0));
    expect(keys()).not.toContain(name(TOTAL - 1));
    expect(repeater.state).toMatchObject({ shownSeries: MAX_BREAKDOWN_PANELS, totalSeries: TOTAL });
  });

  it('renders all the series after toggling show all, and the cap again after toggling back', () => {
    const { keys, repeater } = setup(buildSeries(TOTAL));

    repeater.toggleShowAll();
    expect(keys()).toHaveLength(TOTAL);

    repeater.toggleShowAll();
    expect(keys()).toHaveLength(MAX_BREAKDOWN_PANELS);
  });

  it('searches every series, including the ones beyond the cap', () => {
    const { keys, search } = setup([...buildSeries(TOTAL), buildFrame('needle-in-the-haystack')]);
    expect(keys()).not.toContain('needle-in-the-haystack');

    search('needle-in-the-haystack');

    expect(keys()).toEqual(['needle-in-the-haystack']);
  });

  it('renders the no-results scene when nothing matches', () => {
    const { body, search } = setup([buildFrame('alpha'), buildFrame('beta')]);

    search('zzzzzz');

    expect(body.state.children).toHaveLength(1);
    expect(body.state.children[0]).toBeInstanceOf(SceneFlexLayout);
  });

  describe('limit alert', () => {
    const toggle = () => screen.getByTestId(testIds.breakdowns.common.toggleShowAllSeries);
    const alert = () => screen.getByTestId(testIds.breakdowns.common.seriesLimitAlert);

    it('is not shown at or below the cap', () => {
      const { repeater } = setup(buildSeries(MAX_BREAKDOWN_PANELS));
      render(<repeater.Component model={repeater} />);

      expect(screen.queryByTestId(testIds.breakdowns.common.seriesLimitAlert)).not.toBeInTheDocument();
    });

    it('shows the counts above the cap and warns once everything is shown', () => {
      const { repeater } = setup(buildSeries(TOTAL));
      render(<repeater.Component model={repeater} />);

      expect(alert()).toHaveTextContent(`Showing the first ${MAX_BREAKDOWN_PANELS} of ${TOTAL} values.`);
      expect(screen.getAllByTestId('panel')).toHaveLength(MAX_BREAKDOWN_PANELS);

      fireEvent.click(toggle());

      expect(alert()).toHaveTextContent(`Showing all ${TOTAL} values. This might slow down or freeze your browser.`);
      expect(toggle()).toHaveTextContent('Show fewer');
      expect(screen.getAllByTestId('panel')).toHaveLength(TOTAL);
    });
  });
});
