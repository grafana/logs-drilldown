import { LogsFieldExtremesPanel } from './LogsFieldExtremesPanel';
import { buildFieldsQueryString, getDetectedFieldType } from 'services/fields';
import { getQueryRunnerFromProvider } from 'services/panel';

jest.mock('Components/ServiceScene/ServiceScene', () => ({
  getDetectedFieldsFrame: jest.fn(),
  ServiceScene: class {},
}));

jest.mock('services/fields', () => ({
  buildFieldsQueryString: jest.fn(),
  getDetectedFieldType: jest.fn(() => 'int'),
}));

jest.mock('services/store', () => ({
  getLogsFieldExtremesField: jest.fn(),
  getLogsVolumeOption: jest.fn(() => false),
  setLogsFieldExtremesField: jest.fn(),
  setLogsVolumeOption: jest.fn(),
}));

jest.mock('services/variableGetters', () => ({
  getFieldsVariable: jest.fn(),
  getJSONFieldsVariable: jest.fn(),
  getMetadataVariable: jest.fn(),
}));

const EXPR = 'max_over_time({a="b"} | unwrap latency [$__auto]) by ()';

function createExtremes() {
  const extremes = new LogsFieldExtremesPanel({ aggregation: 'max' });
  // setField builds the panel, as activation would
  extremes.setField('latency');
  const panel = extremes.state.panel;
  if (!panel?.state.$data) {
    throw new Error('expected a panel with data');
  }
  const runner = getQueryRunnerFromProvider(panel.state.$data);
  jest.spyOn(runner, 'runQueries').mockImplementation(() => {});
  return { extremes, panel, runner };
}

describe('LogsFieldExtremesPanel', () => {
  beforeEach(() => {
    jest.mocked(buildFieldsQueryString).mockReturnValue(EXPR);
  });

  it('does not build a panel when the aggregation changes while inactive', () => {
    const extremes = new LogsFieldExtremesPanel({ aggregation: 'max' });
    extremes.setState({ field: 'latency' });

    extremes.setAggregation('min');

    expect(extremes.state.aggregation).toBe('min');
    expect(extremes.state.panel).toBeUndefined();
  });

  describe('onDetectedFieldsLoaded', () => {
    beforeEach(() => {
      jest.mocked(getDetectedFieldType).mockReturnValue('int');
    });

    it('updates the query on the existing panel when the detected fields change the expression', () => {
      const { extremes, panel, runner } = createExtremes();
      jest.mocked(buildFieldsQueryString).mockReturnValue(EXPR.replace('| unwrap', '| json | unwrap'));

      extremes.onDetectedFieldsLoaded();

      expect(extremes.state.panel).toBe(panel);
      expect(runner.state.queries[0].expr).toContain('| json');
      expect(runner.runQueries).toHaveBeenCalledTimes(1);
    });

    it('rebuilds the panel when the detected type changes the unit', () => {
      const { extremes, panel } = createExtremes();
      jest.mocked(getDetectedFieldType).mockReturnValue('duration');

      extremes.onDetectedFieldsLoaded();

      expect(extremes.state.panel).not.toBe(panel);
      expect(extremes.state.panel?.state.fieldConfig.defaults.unit).toBe('s');
    });

    it('keeps the panel when nothing changed', () => {
      const { extremes, panel, runner } = createExtremes();

      extremes.onDetectedFieldsLoaded();

      expect(extremes.state.panel).toBe(panel);
      expect(runner.runQueries).not.toHaveBeenCalled();
    });
  });

  describe('refreshQuery', () => {
    it('keeps the panel and query when the expression is unchanged', () => {
      const { extremes, panel, runner } = createExtremes();

      extremes.refreshQuery();

      expect(extremes.state.panel).toBe(panel);
      expect(runner.runQueries).not.toHaveBeenCalled();
    });

    it('updates the query on the existing panel when the expression changes', () => {
      const { extremes, panel, runner } = createExtremes();
      jest.mocked(buildFieldsQueryString).mockReturnValue(EXPR.replace('| unwrap', '| json | unwrap'));

      extremes.refreshQuery();

      expect(extremes.state.panel).toBe(panel);
      expect(runner.state.queries[0].expr).toContain('| json');
      expect(runner.runQueries).toHaveBeenCalledTimes(1);
    });
  });
});
