import { AdHocFiltersVariable } from '@grafana/scenes';

import { renderLogQLLabelFilters, renderLogQLLineFilter } from './query';
import { createQueryCodeUrl, validateQueryCode } from './queryCode';
import { DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS } from './variables';

describe('query code', () => {
  it('accepts a stream selector and a line filter', () => {
    expect(validateQueryCode('{service_name="checkout"} |= "error"')).toMatchObject({ status: 'supported' });
  });

  it.each(['', 'hello world', '123', '{service_name="checkout"', '{service_name="checkout"} |='])(
    'ignores incomplete or unrelated input: %s',
    (query) => {
      expect(validateQueryCode(query).status).toBe('invalid');
    }
  );

  it.each([
    'rate({service_name="checkout"}[5m])',
    '{service_name="checkout"} | line_format "{{.message}}"',
    '{service_name="checkout"} | json | status="500" or method="POST"',
    '{service_name="checkout", cluster=""}',
    '{service_name="a", service_name="b"}',
    '{service_name="checkout"} |= "error" or "warn"',
  ])('rejects a conversion that would change the query: %s', (query) => {
    expect(validateQueryCode(query).status).toBe('unsupported');
  });

  it('replaces query filters while preserving the relative time range and view options', () => {
    const analysis = validateQueryCode('{service_name=~"checkout|payments"} |= "a  b"');
    if (analysis.status !== 'supported') {
      throw new Error('Expected a supported query');
    }
    const url = new URL(
      createQueryCodeUrl(
        analysis,
        'loki',
        { from: 'now-1h', to: 'now' },
        '?var-filters=old&var-fields=old&var-levels=old&var-jsonFields=old&var-lineFormat=old&visualizationType=table&queryCode=code'
      ),
      'http://localhost'
    );
    expect(url.pathname).toContain('/service/checkout%7Cpayments/logs');
    expect(url.searchParams.get('from')).toBe('now-1h');
    expect(url.searchParams.get('visualizationType')).toBe('table');
    expect(url.searchParams.get('queryCode')).toBe('code');
    expect(url.searchParams.get('var-fields')).toBe('');
    expect(url.searchParams.get('var-levels')).toBe('');
    expect(url.searchParams.get('var-jsonFields')).toBe('');
    expect(url.searchParams.get('var-lineFormat')).toBe('');
    const labels = new AdHocFiltersVariable({ name: 'filters', expressionBuilder: renderLogQLLabelFilters });
    const lines = new AdHocFiltersVariable({ name: 'lineFilters', expressionBuilder: renderLogQLLineFilter });
    labels.urlSync?.updateFromUrl({ 'var-filters': url.searchParams.getAll('var-filters') });
    lines.urlSync?.updateFromUrl({ 'var-lineFilters': url.searchParams.getAll('var-lineFilters') });
    expect(renderLogQLLabelFilters(labels.state.filters)).toBe('service_name=~"checkout|payments"');
    expect(renderLogQLLineFilter(lines.state.filters)).toBe('|= "a  b"');
  });

  it.each([
    '{service_name=~"tempo-distributor|tempo-ingester"} |= "error"',
    '{service_name = "checkout", cluster != "dev"} | trace_id="abc" |= "a  b"',
    '{service_name="checkout"} |~ `error\\d+`',
    `{service_name="checkout"} ${DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS} | status>400`,
  ])('preserves a representable query: %s', (query) => {
    expect(validateQueryCode(query).status).toBe('supported');
  });

  it('explicitly clears removed filters when applying on the same route', () => {
    const analysis = validateQueryCode('{service_name="checkout"}');
    if (analysis.status !== 'supported') {
      throw new Error('Expected a supported query');
    }
    const url = new URL(
      createQueryCodeUrl(analysis, 'loki', { from: 'now-1h', to: 'now' }, '?sortOrder=Ascending'),
      'http://localhost'
    );
    const lines = new AdHocFiltersVariable({
      name: 'lineFilters',
      filters: [{ key: 'caseSensitive', operator: '|=', value: 'old' }],
    });
    const values = Object.fromEntries([...url.searchParams.keys()].map((key) => [key, url.searchParams.getAll(key)]));
    lines.urlSync?.updateFromUrl(values);
    expect(lines.state.filters).toEqual([]);
    expect(url.searchParams.get('sortOrder')).toBe('Ascending');
  });
});
