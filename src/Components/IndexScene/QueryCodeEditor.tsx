import React from 'react';

import { css } from '@emotion/css';

import { GrafanaTheme2 } from '@grafana/data';
import { t, Trans } from '@grafana/i18n';
import { SceneComponentProps } from '@grafana/scenes';
import { Alert, Button, CodeEditor, LinkButton, Stack, Text, useStyles2 } from '@grafana/ui';

import { QueryCodeScene } from './QueryCodeScene';
import { testIds } from 'services/testIds';

export default function QueryCodeEditor({ model }: SceneComponentProps<QueryCodeScene>) {
  const { draft, datasourceUid } = model.useState();
  const styles = useStyles2(getStyles);
  const analysis = model.analysis;
  const queryPreview = model.queryPreview;
  return (
    <section
      className={styles.editor}
      data-testid={testIds.queryCode.editor}
      aria-label={t('query-code.editor', 'LogQL query editor')}
    >
      <Text variant="bodySmall" color="secondary">
        <Trans i18nKey="query-code.run-hint">Edits run when you choose Run query or press Shift+Enter.</Trans>
      </Text>
      {model.stale && (
        <Alert
          severity="warning"
          title={t('query-code.stale', 'The applied filters or data source changed while you were editing.')}
        >
          <Trans i18nKey="query-code.stale-description">
            Reload from filters to start again, or run this draft to replace the current filters.
          </Trans>
        </Alert>
      )}
      <div
        className={styles.expression}
        onKeyDownCapture={(event) => {
          if (event.key === 'Enter' && event.shiftKey) {
            event.preventDefault();
            event.stopPropagation();
            model.run();
          }
        }}
      >
        <CodeEditor
          key={model.state.key}
          language="logql"
          value={draft}
          height={150}
          showLineNumbers
          showMiniMap={false}
          wordWrap
          monacoOptions={{
            ariaLabel: t('query-code.expression', 'LogQL query'),
            automaticLayout: true,
            scrollBeyondLastLine: false,
          }}
          onChange={model.setDraft}
          onSave={model.run}
          onEditorDidMount={(editor) => editor.focus()}
        />
      </div>
      <Text variant="bodySmall" color="secondary">
        <Trans i18nKey="query-code.toolbar-context">
          The selected data source and time range apply to this query. Running it updates the Drilldown filters.
        </Trans>
      </Text>
      {draft.trim() && analysis.status !== 'supported' && (
        <Alert
          severity="warning"
          data-testid={testIds.queryCode.validation}
          title={
            analysis.status === 'invalid'
              ? t('query-code.invalid', 'Enter a complete LogQL log query.')
              : t('query-code.unsupported', 'This query cannot be represented by Drilldown filters.')
          }
        >
          {analysis.status === 'unsupported' && (
            <Trans i18nKey="query-code.unsupported-description">
              Open the query in Explore to keep all of its stages and filters.
            </Trans>
          )}
        </Alert>
      )}
      {queryPreview && (
        <details className={styles.details}>
          <summary data-testid={testIds.queryCode.previewToggle}>
            {t('query-code.data-source-preview', 'Query sent to data source')}
          </summary>
          <pre className={styles.preview} data-testid={testIds.queryCode.preview}>
            {JSON.stringify(queryPreview, null, 2)}
          </pre>
          <Text variant="bodySmall" color="secondary">
            <Trans i18nKey="query-code.parsing">
              Drilldown uses your parser settings to expose fields in the returned logs.
            </Trans>
          </Text>
        </details>
      )}
      <Stack wrap="wrap">
        <Button
          icon="play"
          data-testid={testIds.queryCode.run}
          onClick={model.run}
          disabled={analysis.status !== 'supported' || !datasourceUid}
        >
          {model.stale ? t('query-code.replace-filters', 'Replace filters') : t('query-code.run', 'Run query')}
        </Button>
        <Button
          variant="secondary"
          fill="outline"
          disabled={!model.dirty && !model.stale}
          onClick={model.reloadFromFilters}
          data-testid={testIds.queryCode.reload}
        >
          {model.stale ? t('query-code.reload', 'Reload from filters') : t('query-code.discard', 'Discard edits')}
        </Button>
        {analysis.status === 'unsupported' && datasourceUid && (
          <LinkButton href={model.getExploreUrl()} variant="secondary" data-testid={testIds.queryCode.explore}>
            {t('query-code.explore', 'Open in Explore')}
          </LinkButton>
        )}
      </Stack>
    </section>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  editor: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: theme.spacing(1),
    minWidth: 0,
    width: '100%',
    padding: theme.spacing(1.5),
    background: theme.colors.background.secondary,
    borderRadius: theme.shape.radius.default,
  }),
  expression: css({
    minWidth: 0,
    overflow: 'hidden',
    border: `1px solid ${theme.colors.border.weak}`,
    borderRadius: theme.shape.radius.default,
  }),
  details: css({
    '& summary': { cursor: 'pointer', color: theme.colors.text.secondary },
  }),
  preview: css({
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    maxHeight: 360,
    overflowY: 'auto',
    marginTop: theme.spacing(1),
    padding: theme.spacing(1.5),
    background: theme.colors.background.primary,
    border: `1px solid ${theme.colors.border.weak}`,
    borderRadius: theme.shape.radius.default,
  }),
});
