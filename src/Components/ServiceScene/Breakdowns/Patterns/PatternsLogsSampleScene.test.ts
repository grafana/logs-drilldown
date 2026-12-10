import { ReplaySubject } from 'rxjs';

import { dateTime, getDefaultTimeRange, LoadingState, PanelData } from '@grafana/data';
import {
  SceneDataNode,
  SceneDataProviderResult,
  SceneDataTransformer,
  SceneFlexItem,
  SceneFlexLayout,
  sceneGraph,
  VizPanel,
} from '@grafana/scenes';

import { isNotQueryResult, PatternsLogsSampleScene } from './PatternsLogsSampleScene';
import { PatternsViewTableScene } from './PatternsViewTableScene';
import { getQueryRunner } from 'services/panel';

jest.mock('services/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('services/scenes', () => ({ getExplorationFor: jest.fn() }));
jest.mock('services/query', () => ({ buildDataQuery: jest.fn(() => ({ expr: '', refId: 'A' })) }));
jest.mock('services/panel', () => ({ getQueryRunner: jest.fn() }));
jest.mock('./PatternNameLabel', () => ({ PatternNameLabel: () => null }));

class FakeRunner {
  public results = new ReplaySubject<SceneDataProviderResult>(1);
  public runner = new SceneDataTransformer({ transformations: [] });

  constructor() {
    jest.spyOn(this.runner, 'getResultsStream').mockReturnValue(this.results);
  }

  public emit(data: Partial<PanelData>) {
    this.results.next({
      data: { series: [], state: LoadingState.Done, timeRange: getDefaultTimeRange(), ...data },
      origin: this.runner,
    });
  }
}

const request: PanelData['request'] = {
  app: 'test',
  interval: '1s',
  intervalMs: 1000,
  range: getDefaultTimeRange(),
  requestId: 'Q100',
  scopedVars: {},
  startTime: 0,
  targets: [],
  timezone: 'browser',
};

function result(data: Partial<PanelData>): SceneDataProviderResult {
  return {
    data: { series: [], state: LoadingState.Done, timeRange: getDefaultTimeRange(), ...data },
    origin: new SceneDataNode(),
  };
}

describe('isNotQueryResult', () => {
  test('flags the empty Done result scenes publishes for annotation layers', () => {
    expect(isNotQueryResult(result({ annotations: [] }))).toBe(true);
  });

  test('does not flag a real Done result with no series', () => {
    expect(isNotQueryResult(result({ request }))).toBe(false);
  });

  test('does not flag non-Done results', () => {
    expect(isNotQueryResult(result({ state: LoadingState.Loading }))).toBe(false);
    expect(isNotQueryResult(result({ state: LoadingState.Error }))).toBe(false);
  });
});

describe('PatternsLogsSampleScene', () => {
  let runners: FakeRunner[];
  let scene: PatternsLogsSampleScene;

  function getItems() {
    const body = scene.state.body;
    if (!(body instanceof SceneFlexLayout)) {
      throw new Error('scene body not built');
    }
    const [notice, viz] = body.state.children;
    if (
      !(notice instanceof SceneFlexItem) ||
      !(viz instanceof SceneFlexItem) ||
      !(viz.state.body instanceof VizPanel)
    ) {
      throw new Error('unexpected body layout');
    }
    return { notice, panel: viz.state.body, viz };
  }

  beforeEach(() => {
    runners = [];
    jest.mocked(getQueryRunner).mockImplementation(() => {
      const fake = new FakeRunner();
      runners.push(fake);
      return fake.runner;
    });

    jest.spyOn(sceneGraph, 'getTimeRange').mockReturnValue({
      state: { value: { from: dateTime(), raw: { from: 'now-15m', to: 'now' }, to: dateTime() } },
    } as never);
    jest.spyOn(sceneGraph, 'getAncestor').mockReturnValue(new PatternsViewTableScene({ patternFrames: [] }));

    scene = new PatternsLogsSampleScene({ pattern: 'level=info msg=<_>' });
    scene.activate();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('ignores the annotations-only Done result published before the query runs', () => {
    const [withFilters] = runners;

    withFilters.emit({ annotations: [] });

    const { notice, panel, viz } = getItems();
    expect(runners).toHaveLength(1);
    expect(panel.state.$data).toBe(withFilters.runner);
    expect(viz.state.isHidden).toBeFalsy();
    expect(notice.state.isHidden).toBeFalsy();
    expect(notice.state.body).toBeUndefined();
  });

  test('keeps the panel visible when the real result arrives after the annotations-only result', () => {
    const [withFilters] = runners;

    withFilters.emit({ annotations: [] });
    withFilters.emit({ request, series: [{ fields: [], length: 3 }] });

    const { panel, viz } = getItems();
    expect(panel.state.$data).toBe(withFilters.runner);
    expect(viz.state.isHidden).toBeFalsy();
  });

  test('still falls back to the unfiltered query when the real result is empty', () => {
    const [withFilters] = runners;

    withFilters.emit({ annotations: [] });
    withFilters.emit({ request });

    const { notice, panel } = getItems();
    expect(runners).toHaveLength(2);
    expect(panel.state.$data).toBe(runners[1].runner);
    expect(notice.state.body).toBeDefined();
  });

  test('does not hide the panel for an annotations-only result from the unfiltered query', () => {
    const [withFilters] = runners;
    withFilters.emit({ request });
    const withoutFilters = runners[1];

    withoutFilters.emit({ annotations: [] });
    expect(getItems().viz.state.isHidden).toBeFalsy();

    withoutFilters.emit({ request });
    expect(getItems().viz.state.isHidden).toBe(true);
  });
});
