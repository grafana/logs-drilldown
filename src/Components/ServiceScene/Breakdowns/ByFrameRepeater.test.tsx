import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { DataFrame, DataQueryRequest, FieldType, getDefaultTimeRange, LoadingState, toDataFrame } from '@grafana/data';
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

function setup(series: DataFrame[], { direction = 'asc', state = LoadingState.Done } = {}) {
  let filter = '';
  const body = new SceneFlexLayout({ children: [] });
  const getLayoutChild = jest.fn(
    (frame: DataFrame) =>
      new SceneFlexItem({
        body: new SceneReactObject({ reactNode: <div data-testid="panel" /> }),
        key: getLabelValue(frame),
      })
  );
  const repeater = new ByFrameRepeater({
    body,
    direction,
    getFilter: () => filter,
    getLayoutChild,
    sortBy: 'alphabetical',
  });
  // filterByString looks for a LayoutSwitcher ancestor
  const dataNode = new SceneDataNode({ data: { series, state, timeRange: getDefaultTimeRange() } });
  new LayoutSwitcher({
    $data: dataNode,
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
  return { body, dataNode, getLayoutChild, keys, repeater, search };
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

  it('goes back to the cap when a new query brings its data', () => {
    const request = (requestId: string) => ({ requestId }) as DataQueryRequest;
    const { dataNode, keys, repeater } = setup(buildSeries(TOTAL));
    const data = (requestId: string) => ({
      data: {
        request: request(requestId),
        series: buildSeries(TOTAL),
        state: LoadingState.Done,
        timeRange: getDefaultTimeRange(),
      },
    });
    dataNode.setState(data('a'));
    repeater.toggleShowAll();
    expect(keys()).toHaveLength(TOTAL);

    dataNode.setState(data('b'));

    expect(keys()).toHaveLength(MAX_BREAKDOWN_PANELS);
    expect(repeater.state.showAll).toBe(false);
  });

  it('goes back to the cap when the search is cleared', () => {
    const { keys, repeater, search } = setup(buildSeries(TOTAL));
    repeater.toggleShowAll();
    search(name(0));
    expect(repeater.state.showAll).toBe(true);

    search('');

    expect(keys()).toHaveLength(MAX_BREAKDOWN_PANELS);
    expect(repeater.state.showAll).toBe(false);
  });

  it('does not sort while streaming and sorts once the response is done', () => {
    const series = buildSeries(3);
    const { dataNode, keys } = setup(series, { direction: 'desc', state: LoadingState.Streaming });
    expect(keys()).toEqual([name(0), name(1), name(2)]);

    dataNode.setState({ data: { series: [...series], state: LoadingState.Done, timeRange: getDefaultTimeRange() } });

    expect(keys()).toEqual([name(2), name(1), name(0)]);
  });

  it('keeps the existing panels while streaming and rebuilds them once when done', () => {
    const { body, dataNode } = setup(buildSeries(2), { state: LoadingState.Streaming });
    const [first] = body.state.children;
    const timeRange = getDefaultTimeRange();

    dataNode.setState({ data: { series: buildSeries(3), state: LoadingState.Streaming, timeRange } });
    expect(body.state.children).toHaveLength(3);
    expect(body.state.children[0]).toBe(first);

    dataNode.setState({ data: { series: buildSeries(3), state: LoadingState.Done, timeRange } });
    expect(body.state.children).toHaveLength(3);
    expect(body.state.children[0]).not.toBe(first);
  });

  it('finds series appended in place while streaming', () => {
    const series = [buildFrame('alpha')];
    const { dataNode, keys, search } = setup(series, { state: LoadingState.Streaming });

    series.push(buildFrame('beta'));
    dataNode.setState({ data: { series, state: LoadingState.Streaming, timeRange: getDefaultTimeRange() } });
    search('beta');

    expect(keys()).toEqual(['beta']);
  });

  it('does not reuse panels from a previous request while streaming', () => {
    const timeRange = getDefaultTimeRange();
    const request = (requestId: string) => ({ requestId }) as DataQueryRequest;
    const { body, dataNode } = setup(buildSeries(2), { state: LoadingState.Streaming });
    dataNode.setState({ data: { request: request('a'), series: buildSeries(2), state: LoadingState.Done, timeRange } });
    const [first] = body.state.children;

    dataNode.setState({
      data: { request: request('b'), series: buildSeries(3), state: LoadingState.Streaming, timeRange },
    });

    expect(body.state.children).toHaveLength(3);
    expect(body.state.children[0]).not.toBe(first);
  });

  it('reuses the panels when searching and when clearing the search', () => {
    const { body, getLayoutChild, search } = setup([buildFrame('alpha'), buildFrame('beta'), buildFrame('gamma')]);
    const [alpha, beta, gamma] = body.state.children;
    getLayoutChild.mockClear();

    search('gamma');
    expect(body.state.children).toHaveLength(1);
    expect(body.state.children[0]).toBe(gamma);

    search('');
    expect(body.state.children).toHaveLength(3);
    expect(body.state.children[0]).toBe(alpha);
    expect(body.state.children[1]).toBe(beta);
    expect(getLayoutChild).not.toHaveBeenCalled();
  });

  it('only builds the missing panels when showing all', () => {
    const { getLayoutChild, repeater } = setup(buildSeries(TOTAL));
    getLayoutChild.mockClear();

    repeater.toggleShowAll();

    expect(getLayoutChild).toHaveBeenCalledTimes(TOTAL - MAX_BREAKDOWN_PANELS);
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
