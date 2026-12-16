import React from 'react';

import { css } from '@emotion/css';

import { AppPluginMeta, GrafanaTheme2, PluginConfigPageProps, PluginMeta } from '@grafana/data';
import { Trans } from '@grafana/i18n';
import { updateAppPluginSettings } from '@grafana/plugin-compat/apps';
import { locationService } from '@grafana/runtime';
import { Button, Text, useStyles2 } from '@grafana/ui';

import type { JsonData } from './AppConfig';
import { logger } from 'services/logger';
import { testIds } from 'services/testIds';

type Props = Pick<PluginConfigPageProps<AppPluginMeta<JsonData>>, 'plugin'> & {
  disabled?: boolean;
  jsonData: JsonData;
};

export function ConfigFooter({ disabled, jsonData, plugin }: Props) {
  const styles = useStyles2(getStyles);
  const { enabled, pinned } = plugin.meta;

  return (
    <footer className={styles.footer}>
      <Text color="secondary" variant="bodySmall">
        <Trans i18nKey="components.app-config.active-users-reload-reflect-configuration-changes">
          Active users must reload the app to reflect configuration changes.
        </Trans>
      </Text>
      <Button
        type="submit"
        data-testid={testIds.appConfig.submit}
        onClick={() => updatePluginAndReload(plugin.meta.id, { enabled, jsonData, pinned })}
        disabled={disabled}
      >
        <Trans i18nKey="components.app-config.save-settings">Save settings</Trans>
      </Button>
    </footer>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  footer: css({
    display: 'flex',
    gap: theme.spacing(1),
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    bottom: 0,
    left: 0,
    background: theme.colors.background.secondary,
    zIndex: theme.zIndex.navbarFixed,
    padding: theme.spacing(1, 2),
    border: `1px solid ${theme.colors.border.weak}`,
    borderRadius: theme.shape.radius.sm,
  }),
});

const updatePluginAndReload = async (pluginId: string, data: Partial<PluginMeta<JsonData>>) => {
  try {
    await updatePlugin(pluginId, data);

    // Reload to propagate the saved configuration to the plugin.
    locationService.reload();
  } catch (e) {
    logger.error(e, { msg: 'Error while updating the plugin' });
  }
};

export const updatePlugin = async (pluginId: string, data: Partial<PluginMeta>) => {
  return updateAppPluginSettings(pluginId, data);
};
