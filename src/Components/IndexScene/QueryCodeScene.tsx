import React, { lazy, Suspense } from 'react';

import { toURLRange, urlUtil } from '@grafana/data';
import { t } from '@grafana/i18n';
import { Matcher } from '@grafana/lezer-logql';
import { config, locationService } from '@grafana/runtime';
import {
  sceneGraph,
  SceneComponentProps,
  SceneObjectBase,
  SceneObjectState,
  SceneObjectUrlSyncConfig,
  SceneObjectUrlValues,
} from '@grafana/scenes';
import { LoadingPlaceholder, ToolbarButton } from '@grafana/ui';

import { buildLogsQuery } from 'Components/ServiceScene/ServiceScene';
import { reportAppInteraction, USER_EVENTS_ACTIONS, USER_EVENTS_PAGES } from 'services/analytics';
import { PageSlugs } from 'services/enums';
import { getNodesFromQuery } from 'services/logqlMatchers';
import { getParserEnabled } from 'services/parserToggle';
import { createQueryCodeUrl, validateQueryCode } from 'services/queryCode';
import { getDrilldownSlug } from 'services/routing';
import { testIds } from 'services/testIds';
import { getDataSourceVariable } from 'services/variableGetters';
import {
  LOG_STREAM_SELECTOR_EXPR,
  VAR_DATASOURCE,
  VAR_FIELDS,
  VAR_JSON_FIELDS,
  VAR_JSON_PARSER,
  VAR_LABELS,
  VAR_LEVELS,
  VAR_LINE_FILTERS,
  VAR_LINE_FORMAT,
  VAR_LOGFMT_PARSER,
  VAR_METADATA,
  VAR_PATTERNS,
} from 'services/variables';

const QueryCodeEditor = lazy(() => import('./QueryCodeEditor'));

interface QueryCodeSceneState extends SceneObjectState {
  appliedExpression: string;
  baselineDatasourceUid: string;
  baselineExpression: string;
  datasourceUid: string;
  draft: string;
  initialized: boolean;
  mode: 'builder' | 'code';
}

export class QueryCodeScene extends SceneObjectBase<QueryCodeSceneState> {
  protected _urlSync = new SceneObjectUrlSyncConfig(this, { keys: ['queryCode'] });

  constructor() {
    super({
      mode: 'builder',
      draft: '',
      baselineExpression: '',
      baselineDatasourceUid: '',
      appliedExpression: '',
      datasourceUid: '',
      initialized: false,
    });
    this.addActivationHandler(() => {
      this.synchronize();
      const subscriptions = [
        VAR_DATASOURCE,
        VAR_LABELS,
        VAR_FIELDS,
        VAR_METADATA,
        VAR_LEVELS,
        VAR_LINE_FILTERS,
        VAR_PATTERNS,
        VAR_JSON_FIELDS,
        VAR_LINE_FORMAT,
        VAR_JSON_PARSER,
        VAR_LOGFMT_PARSER,
      ].map((name) => sceneGraph.lookupVariable(name, this)?.subscribeToState(this.synchronize));
      return () => {
        subscriptions.forEach((subscription) => subscription?.unsubscribe());
      };
    });
  }

  setDraft = (draft: string) => this.setState({ draft });
  setMode = (mode: 'builder' | 'code') => this.setState({ mode });

  toggleMode = () => {
    const mode = this.state.mode === 'code' ? 'builder' : 'code';
    reportAppInteraction(USER_EVENTS_PAGES.service_details, USER_EVENTS_ACTIONS.service_details.query_code_toggled, {
      enabled: mode === 'code',
    });
    this.setMode(mode);
  };

  get dirty() {
    return this.state.draft !== this.state.baselineExpression;
  }

  get stale() {
    return (
      this.dirty &&
      (this.state.appliedExpression !== this.state.baselineExpression ||
        this.state.datasourceUid !== this.state.baselineDatasourceUid)
    );
  }

  get analysis() {
    return validateQueryCode(this.state.draft, getParserEnabled());
  }

  get queryPreview() {
    const analysis = this.analysis;
    if (analysis.status !== 'supported' || !this.state.datasourceUid) {
      return undefined;
    }
    return {
      ...buildLogsQuery(this, analysis.expression),
      datasource: { type: 'loki', uid: this.state.datasourceUid },
    };
  }

  synchronize = () => {
    const expression = sceneGraph.interpolate(this, LOG_STREAM_SELECTOR_EXPR).trim();
    const appliedExpression = getNodesFromQuery(expression, [Matcher]).length ? expression : '';
    const datasourceUid = getDataSourceVariable(this).getValue().toString();
    const clean = !this.state.initialized || !this.dirty;
    this.setState({
      initialized: true,
      appliedExpression,
      datasourceUid,
      ...(clean
        ? { draft: appliedExpression, baselineExpression: appliedExpression, baselineDatasourceUid: datasourceUid }
        : {}),
    });
  };

  reloadFromFilters = () =>
    this.setState({
      draft: this.state.appliedExpression,
      baselineExpression: this.state.appliedExpression,
      baselineDatasourceUid: this.state.datasourceUid,
    });

  run = () => {
    const analysis = this.analysis;
    if (analysis.status !== 'supported' || !this.state.datasourceUid) {
      return;
    }
    const timeRange = sceneGraph.getTimeRange(this);
    const location = locationService.getLocation();
    const applied = validateQueryCode(this.state.appliedExpression, getParserEnabled());
    const refresh =
      location.pathname.replace(/\/+$/, '').endsWith('/logs') &&
      applied.status === 'supported' &&
      applied.expression === analysis.expression;
    const path = createQueryCodeUrl(analysis, this.state.datasourceUid, timeRange.state.value.raw, location.search);
    this.setState({
      draft: analysis.expression,
      baselineExpression: analysis.expression,
      baselineDatasourceUid: this.state.datasourceUid,
    });
    reportAppInteraction(USER_EVENTS_PAGES.service_details, USER_EVENTS_ACTIONS.service_details.query_code_applied);
    if (refresh) {
      timeRange.onRefresh();
      this.synchronize();
    } else {
      locationService.push(path);
    }
  };

  getExploreUrl = () =>
    urlUtil.renderUrl(`${config.appSubUrl ?? ''}/explore`, {
      schemaVersion: 1,
      panes: JSON.stringify({
        logs: {
          datasource: this.state.datasourceUid,
          queries: [
            { refId: 'A', expr: this.state.draft, datasource: { type: 'loki', uid: this.state.datasourceUid } },
          ],
          range: toURLRange(sceneGraph.getTimeRange(this).state.value.raw),
        },
      }),
    });

  getUrlState() {
    return { queryCode: this.state.mode === 'code' ? 'code' : null };
  }

  updateFromUrl(values: SceneObjectUrlValues) {
    this.setMode(values.queryCode === 'code' ? 'code' : 'builder');
  }

  static Component = ({ model }: SceneComponentProps<QueryCodeScene>) => {
    const { mode } = model.useState();
    return mode === 'code' && getDrilldownSlug() !== PageSlugs.explore ? (
      <Suspense fallback={<LoadingPlaceholder text={t('query-code.loading', 'Loading query editor')} />}>
        <QueryCodeEditor model={model} />
      </Suspense>
    ) : null;
  };
}

export function QueryCodeButton({ model }: SceneComponentProps<QueryCodeScene>) {
  const { mode } = model.useState();
  return (
    <ToolbarButton
      data-testid={testIds.queryCode.toggle}
      aria-label={t('query-code.show-code', 'Edit LogQL query')}
      aria-pressed={mode === 'code'}
      variant={mode === 'code' ? 'active' : 'canvas'}
      tooltip={t('query-code.show-code', 'Edit LogQL query')}
      icon={
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14.5 3l-5 18" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      }
      onClick={model.toggleMode}
    />
  );
}
