import { AdHocFiltersVariable, sceneGraph, SceneObject, SceneQueryRunner } from '@grafana/scenes';

import { logger } from './logger';
import { getQueryRunner } from './panel';
import { buildDataQuery, interpolateExpression } from './query';
import { getQueryRunnerFromChildren } from './scenes';
import { LOG_STREAM_SELECTOR_EXPR, LOG_STREAM_SELECTOR_NO_PARSER_EXPR, VAR_FIELDS } from './variables';
import { FieldValuesBreakdownScene } from 'Components/ServiceScene/Breakdowns/FieldValuesBreakdownScene';
import { LabelValuesBreakdownScene } from 'Components/ServiceScene/Breakdowns/LabelValuesBreakdownScene';
import { LOGS_COUNT_QUERY_REFID } from 'Components/ServiceScene/ServiceScene';

export function getQueryRunnerFromSceneGraph(sceneRef: SceneObject) {
  const $data = sceneGraph.getData(sceneRef);
  let queryRunner = $data instanceof SceneQueryRunner ? $data : getQueryRunnerFromChildren($data)[0];

  // If we don't have a query runner, then our panel is within a SceneCSSGridItem, we need to get the query runner from there
  if (!queryRunner) {
    const breakdownScene = sceneGraph.findObject(
      sceneRef,
      (o) => o instanceof FieldValuesBreakdownScene || o instanceof LabelValuesBreakdownScene
    );
    if (breakdownScene) {
      const queryProvider = sceneGraph.getData(breakdownScene);

      if (queryProvider instanceof SceneQueryRunner) {
        queryRunner = queryProvider;
      } else {
        queryRunner = getQueryRunnerFromChildren(queryProvider)[0];
      }
    } else {
      logger.error(new Error('Unable to locate query runner!'), {
        msg: 'getQueryRunnerFromSceneGraph: Unable to locate query runner!',
      });
    }
  }

  return queryRunner;
}

export const getQueryExpression = (sceneRef: SceneObject) => {
  let queryRunner = getQueryRunnerFromSceneGraph(sceneRef);
  const uninterpolatedExpr: string | undefined = queryRunner.state.queries[0].expr;
  return interpolateExpression(sceneRef, uninterpolatedExpr);
};

export function getLogCountExpr(hasFieldFilters: boolean) {
  const selector = hasFieldFilters ? LOG_STREAM_SELECTOR_EXPR : LOG_STREAM_SELECTOR_NO_PARSER_EXPR;
  return `sum(count_over_time(${selector}[$__auto]))`;
}

export function getLogCountQueryRunner() {
  const query = {
    ...buildDataQuery(getLogCountExpr(true), {
      queryType: 'instant',
      refId: LOGS_COUNT_QUERY_REFID,
    }),
    // Parsers don't change the line count, so drop them unless a parsed field filter needs them
    get expr() {
      const fieldsVariable = queryRunner ? sceneGraph.lookupVariable(VAR_FIELDS, queryRunner) : undefined;
      const hasFieldFilters =
        !(fieldsVariable instanceof AdHocFiltersVariable) || fieldsVariable.state.filters.length > 0;
      return getLogCountExpr(hasFieldFilters);
    },
  };

  const queryRunner = getQueryRunner(
    [query],
    { runQueriesMode: 'manual' } // for some reason when this query is set to auto, it doesn't run on time range update, looks like there is different behavior with data providers not in the special $data prop
  );

  if (queryRunner instanceof SceneQueryRunner) {
    return queryRunner;
  }
  const error = new Error('log count query provider is not query runner!');
  logger.error(error, { msg: 'getLogCountQueryRunner: invalid return type' });
  throw error;
}
