import { config, getAppPluginVersion } from '@grafana/runtime';

import packageJson from '../../package.json';
import { getFaro, setFaro } from './faroInstance';
import { getFaroEnvironment } from './getFaroEnv';
import { registerFaroInteractionEchoBackend } from './interactionEchoBackend';
import { logger } from 'services/logger';
import { PLUGIN_BASE_URL, PLUGIN_ID } from 'services/plugin';

const getPluginRoutePattern = (appSubUrl: string) => {
  const pluginPath = `${appSubUrl.replace(/\/+$/, '')}${PLUGIN_BASE_URL}`;
  const escapedPluginPath = pluginPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escapedPluginPath}(?:/|$)`);
};

export const initFaro = async () => {
  if (getFaro()) {
    return;
  }

  const faroEnvironment = getFaroEnvironment();
  if (!faroEnvironment) {
    logger.info('Plugin loaded successfully');
    return;
  }

  try {
    const [{ getWebInstrumentations, initializeFaro }, { TracingInstrumentation }] = await Promise.all([
      import('@grafana/faro-web-sdk'),
      import('@grafana/faro-web-tracing'),
    ]);

    const { environment, faroUrl, appName } = faroEnvironment;
    const pluginVersion = (await getAppPluginVersion(PLUGIN_ID)) ?? packageJson.version;
    const userEmail = config.bootData.user?.email;

    setFaro(
      initializeFaro({
        url: faroUrl,
        app: {
          name: appName,
          version: pluginVersion,
          environment,
        },
        ...(userEmail ? { user: { email: userEmail } } : {}),
        instrumentations: [
          ...getWebInstrumentations({
            captureConsole: false,
          }),
          new TracingInstrumentation({
            mode: 'routing',
            pageRouteMatchers: [{ pattern: getPluginRoutePattern(config.appSubUrl), target: 'pathname' }],
          }),
        ],
        isolate: true,
        // Benign browser noise; Grafana core's faro config ignores the same messages
        ignoreErrors: ['ResizeObserver loop limit exceeded', 'ResizeObserver loop completed'],
        beforeSend: (event) => {
          if ((event.meta.page?.url ?? '').includes(PLUGIN_BASE_URL)) {
            return event;
          }

          return null;
        },
      })
    );

    // mirror this plugin's reportInteraction events into faro
    registerFaroInteractionEchoBackend();

    logger.info('Plugin loaded successfully', { pluginId: PLUGIN_ID, appName, environment, pluginVersion });
  } catch (error) {
    logger.error(error instanceof Error ? error : new Error(String(error)), {
      phase: 'initFaro',
    });
  }
};
