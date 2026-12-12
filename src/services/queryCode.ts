import { SyntaxNode } from '@lezer/common';

import { AdHocVariableFilter, RawTimeRange } from '@grafana/data';
import { LineFilter, Matcher, MetricExpr, PipelineStage, Selector } from '@grafana/lezer-logql';

import {
  createAppUrl,
  escapePrimaryLabel,
  setLineFilterUrlParams,
  setUrlParamsFromFieldFilters,
  setUrlParamsFromLabelFilters,
  setUrlParamsFromPatterns,
  stringifyAdHocValues,
  UrlParameters,
} from './extensions/links';
import { LabelType } from './fieldsTypes';
import { getMatcherFromQuery, getNodesFromQuery, isValidQuery } from './logqlMatchers';
import { isOperatorInclusive } from './operatorHelpers';
import {
  renderLogQLFieldFilters,
  renderLogQLLabelFilters,
  renderLogQLLineFilter,
  renderLogQLMetadataFilters,
} from './query';
import { renderPatternFilters } from './renderPatternFilters';
import {
  DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS,
  SERVICE_NAME,
  VAR_JSON_FIELDS,
  VAR_FIELDS_AND_METADATA,
  VAR_LINE_FILTER,
  VAR_LINE_FORMAT,
} from './variables';

type ImportedFilters = ReturnType<typeof getMatcherFromQuery>;
export type QueryCodeAnalysis =
  | { expression: string; filters: ImportedFilters; status: 'supported' }
  | { reason: 'conversion' | 'length' | 'metric' | 'selector' | 'syntax'; status: 'invalid' | 'unsupported' };

export const MAX_QUERY_CODE_LENGTH = 20000;

export function validateQueryCode(expression: string, parsersEnabled = true): QueryCodeAnalysis {
  if (expression.length > MAX_QUERY_CODE_LENGTH) {
    return { status: 'invalid', reason: 'length' };
  }
  if (!expression.trim() || !isValidQuery(expression)) {
    return { status: 'invalid', reason: 'syntax' };
  }
  if (getNodesFromQuery(expression, [Selector]).length === 0) {
    return { status: 'invalid', reason: 'syntax' };
  }
  if (getNodesFromQuery(expression, [MetricExpr]).length) {
    return { status: 'unsupported', reason: 'metric' };
  }

  const filters = getMatcherFromQuery(expression);
  if (!filters.labelFilters.some((filter) => isOperatorInclusive(filter.operator))) {
    return { status: 'unsupported', reason: 'selector' };
  }
  if (/__gfc__|__gfp__|__CVΩ__/.test(expression)) {
    return { status: 'unsupported', reason: 'conversion' };
  }

  const labels = filters.labelFilters.map((filter) => ({ ...filter, value: stringifyAdHocValues(filter.value) }));
  const metadata: AdHocVariableFilter[] = [];
  const fields: AdHocVariableFilter[] = [];
  for (const filter of filters.fields ?? []) {
    if (filter.type === LabelType.StructuredMetadata) {
      metadata.push({ ...filter, value: stringifyAdHocValues(filter.value) });
    } else {
      fields.push({
        ...filter,
        value: stringifyAdHocValues(JSON.stringify({ value: filter.value, parser: filter.parser })),
      });
    }
  }
  const patterns = (filters.patternFilters ?? []).map((filter) => ({
    pattern: filter.value,
    type: filter.operator === '|>' ? ('include' as const) : ('exclude' as const),
  }));
  const lines = (filters.lineFilters ?? []).map((filter, index) => ({
    ...filter,
    key: filter.key.split(',')[0],
    keyLabel: index.toString(),
  }));
  const parser = parsersEnabled || fields.length ? DETECTED_FIELDS_MIXED_FORMAT_EXPR_NO_JSON_FIELDS : '';
  const converted = [
    `{${renderLogQLLabelFilters(labels)}}`,
    renderLogQLMetadataFilters(metadata),
    renderPatternFilters(patterns),
    renderLogQLLineFilter(lines),
    parser,
    renderLogQLFieldFilters(fields),
  ]
    .filter(Boolean)
    .join(' ');

  try {
    if (!isValidQuery(converted) || querySignature(expression) !== querySignature(converted)) {
      return { status: 'unsupported', reason: 'conversion' };
    }
  } catch {
    return { status: 'unsupported', reason: 'conversion' };
  }
  return { status: 'supported', expression: converted, filters };
}

function nodeTokens(node: SyntaxNode, expression: string): string {
  if (!node.firstChild) {
    const text = expression.slice(node.from, node.to);
    const value =
      node.name === 'String' ? JSON.stringify(text.startsWith('`') ? text.slice(1, -1) : JSON.parse(text)) : text;
    return `${node.name}:${value}`;
  }
  const tokens: string[] = [];
  for (let child: SyntaxNode | null = node.firstChild; child; child = child.nextSibling) {
    tokens.push(nodeTokens(child, expression));
  }
  return tokens.join(' ');
}

function querySignature(expression: string): string {
  const selector = getNodesFromQuery(expression, [Selector])[0];
  if (!selector) {
    return '';
  }
  const selectorExpression = expression.slice(selector.from, selector.to);
  const labels = getNodesFromQuery(selectorExpression, [Matcher])
    .map((node) => nodeTokens(node, selectorExpression))
    .sort();
  const stages = getNodesFromQuery(expression, [PipelineStage]);
  const pipeline: string[] = [];
  let pendingFilters: string[] = [];
  const flushFilters = () => {
    pipeline.push(...pendingFilters.sort());
    pendingFilters = [];
  };
  for (const stage of stages) {
    if (stage.getChild('LineFilters')) {
      const stageExpression = expression.slice(stage.from, stage.to);
      pendingFilters.push(
        ...getNodesFromQuery(`{a="b"} ${stageExpression}`, [LineFilter]).map((node) =>
          nodeTokens(node, `{a="b"} ${stageExpression}`)
        )
      );
    } else if (stage.getChild('LabelFilter')) {
      const filter = stage.getChild('LabelFilter');
      if (filter) {
        pendingFilters.push(nodeTokens(filter, expression));
      }
    } else {
      flushFilters();
      pipeline.push(nodeTokens(stage, expression));
    }
  }
  flushFilters();

  // Drilldown adds its standard parsers after filters to expose fields without removing log lines.
  const automaticParser = ['| json', '| logfmt', '| drop __error__, __error_details__'].map((stage) => {
    const source = `{a="b"} ${stage}`;
    const node = getNodesFromQuery(source, [PipelineStage])[0];
    return node ? nodeTokens(node, source) : '';
  });
  if (pipeline.slice(-automaticParser.length).join('\n') === automaticParser.join('\n')) {
    pipeline.splice(-automaticParser.length);
  }
  return JSON.stringify({ labels, pipeline });
}

export function createQueryCodeUrl(
  analysis: Extract<QueryCodeAnalysis, { status: 'supported' }>,
  datasourceUid: string,
  timeRange: RawTimeRange,
  search = ''
): string {
  const primaryLabel = analysis.filters.labelFilters.find((filter) => isOperatorInclusive(filter.operator));
  if (!primaryLabel) {
    throw new Error('A Drilldown query requires an inclusive stream matcher');
  }
  let params = new URLSearchParams(search);
  for (const key of [
    ...Object.values(UrlParameters).filter((key) => key !== UrlParameters.SortOrder),
    `var-${VAR_JSON_FIELDS}`,
    `var-${VAR_LINE_FORMAT}`,
    `var-${VAR_LINE_FILTER}`,
    `var-${VAR_FIELDS_AND_METADATA}`,
    'var-primary_label',
    'var-primary_label_search',
    'selectedLine',
    'panelState',
  ]) {
    params.delete(key);
  }
  params.set(UrlParameters.DatasourceId, datasourceUid);
  params.set(
    UrlParameters.TimeRangeFrom,
    typeof timeRange.from === 'string' ? timeRange.from : timeRange.from.toISOString()
  );
  params.set(UrlParameters.TimeRangeTo, typeof timeRange.to === 'string' ? timeRange.to : timeRange.to.toISOString());
  params = setUrlParamsFromLabelFilters(analysis.filters.labelFilters, params);
  params = setUrlParamsFromFieldFilters(analysis.filters.fields ?? [], params);
  params = setLineFilterUrlParams(analysis.filters.lineFilters ?? [], params);
  params = setUrlParamsFromPatterns(analysis.filters.patternFilters ?? [], params);
  for (const key of [
    UrlParameters.Labels,
    UrlParameters.Fields,
    UrlParameters.Metadata,
    UrlParameters.Levels,
    UrlParameters.LineFilters,
    `var-${VAR_JSON_FIELDS}`,
    `var-${VAR_LINE_FORMAT}`,
    `var-${VAR_LINE_FILTER}`,
  ]) {
    if (!params.has(key)) {
      params.set(key, '');
    }
  }

  const name = primaryLabel.key === SERVICE_NAME ? 'service' : encodeURIComponent(primaryLabel.key);
  return createAppUrl(`/explore/${name}/${escapePrimaryLabel(primaryLabel.value)}/logs`, params);
}
