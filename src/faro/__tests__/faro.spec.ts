import { getWebInstrumentations, initializeFaro } from '@grafana/faro-web-sdk';
import { TracingInstrumentation } from '@grafana/faro-web-tracing';

import { initFaro } from 'faro/faroInit';
import { setFaro } from 'faro/faroInstance';
import { getFaroEnvironment } from 'faro/getFaroEnv';
import { registerFaroInteractionEchoBackend } from 'faro/interactionEchoBackend';
import { logger } from 'services/logger';
import { PLUGIN_BASE_URL } from 'services/plugin';

jest.mock('faro/getFaroEnv');
jest.mock('faro/interactionEchoBackend');
jest.mock('@grafana/faro-web-sdk');
jest.mock('@grafana/faro-web-tracing');
jest.mock('services/logger', () => ({ logger: { info: jest.fn(), error: jest.fn() } }));

const mockAppSubUrl = { current: '' };

jest.mock('@grafana/runtime', () => ({
  config: {
    get appSubUrl() {
      return mockAppSubUrl.current;
    },
    get bootData() {
      throw new Error('bootData is unavailable in MT');
    },
  },
  getAppPluginVersion: jest.fn().mockResolvedValue('1.0.0'),
}));

const mockedGetFaroEnvironment = getFaroEnvironment as jest.MockedFunction<typeof getFaroEnvironment>;
const initializeFaroMock = initializeFaro as jest.MockedFunction<typeof initializeFaro>;
const getWebInstrumentationsMock = getWebInstrumentations as jest.MockedFunction<typeof getWebInstrumentations>;

const DEV_URL = 'https://example.com/collect-dev';
const OPS_URL = 'https://example.com/collect-ops';
const PROD_URL = 'https://example.com/collect-prod';

describe('initFaro()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setFaro(null);
    mockAppSubUrl.current = '';
    initializeFaroMock.mockReturnValue({} as ReturnType<typeof initializeFaro>);
    getWebInstrumentationsMock.mockReturnValue([{} as never]);
  });

  afterEach(() => {
    setFaro(null);
  });

  describe('when Faro is not configured for this deployment', () => {
    test('does not initialize Faro', async () => {
      mockedGetFaroEnvironment.mockReturnValue(undefined);

      await initFaro();

      expect(initializeFaro).not.toHaveBeenCalled();
    });
  });

  describe('when Faro environment is available', () => {
    test.each([
      ['dev', DEV_URL, 'grafana-logsdrilldown-app-dev'],
      ['ops', OPS_URL, 'grafana-logsdrilldown-app-ops'],
      ['prod', PROD_URL, 'grafana-logsdrilldown-app-prod'],
    ])('initializes Faro for %s', async (environment, faroUrl, appName) => {
      mockedGetFaroEnvironment.mockReturnValue({
        environment: environment as 'dev' | 'ops' | 'prod',
        faroUrl,
        appName,
      });

      await initFaro();

      expect(initializeFaro).toHaveBeenCalledTimes(1);
      expect(initializeFaroMock.mock.lastCall?.[0].url).toBe(faroUrl);
      expect(initializeFaroMock.mock.lastCall?.[0].app.name).toBe(appName);
    });

    test('initializes Faro with the proper configuration', async () => {
      mockedGetFaroEnvironment.mockReturnValue({
        environment: 'prod',
        faroUrl: PROD_URL,
        appName: 'grafana-logsdrilldown-app-prod',
      });

      await initFaro();

      const lastCall = initializeFaroMock.mock.lastCall;
      if (lastCall == null) {
        throw new Error('expected initializeFaro to have been called');
      }
      const { app, user, instrumentations, isolate, beforeSend } = lastCall[0];

      expect(app).toStrictEqual({
        name: 'grafana-logsdrilldown-app-prod',
        version: '1.0.0',
        environment: 'prod',
      });

      expect(user).toBeUndefined();

      expect(getWebInstrumentations).toHaveBeenCalledWith({
        captureConsole: false,
      });
      expect(instrumentations).toBeInstanceOf(Array);
      if (!Array.isArray(instrumentations)) {
        throw new Error('expected instrumentations array');
      }
      expect(instrumentations.length).toBe(2);

      expect(isolate).toBe(true);
      expect(beforeSend).toBeInstanceOf(Function);
      expect(registerFaroInteractionEchoBackend).toHaveBeenCalledTimes(1);
      expect(logger.error).not.toHaveBeenCalled();
    });

    test.each([
      {
        deployment: 'root',
        appSubUrl: '',
        pluginPath: PLUGIN_BASE_URL,
        otherPluginPath: '/a/other-plugin',
      },
      {
        deployment: 'sub-path',
        appSubUrl: '/grafana/',
        pluginPath: `/grafana${PLUGIN_BASE_URL}`,
        otherPluginPath: '/grafana/a/other-plugin',
      },
    ])(
      'configures tracing for the plugin route and descendants in a $deployment deployment',
      async ({ appSubUrl, pluginPath, otherPluginPath }) => {
        mockAppSubUrl.current = appSubUrl;
        mockedGetFaroEnvironment.mockReturnValue({
          environment: 'prod',
          faroUrl: PROD_URL,
          appName: 'grafana-logsdrilldown-app-prod',
        });

        await initFaro();

        const tracingCalls = jest.mocked(TracingInstrumentation).mock.calls;
        const lastTracingCall = tracingCalls[tracingCalls.length - 1];
        if (lastTracingCall == null) {
          throw new Error('expected tracing instrumentation to be initialized');
        }

        const tracingOptions = lastTracingCall[0];
        if (tracingOptions == null) {
          throw new Error('expected tracing instrumentation options');
        }

        expect(tracingOptions.mode).toBe('routing');

        const routeMatcher = tracingOptions.pageRouteMatchers?.[0];
        if (routeMatcher == null || !(routeMatcher.pattern instanceof RegExp)) {
          throw new Error('expected a regex page route matcher');
        }

        expect(routeMatcher.target).toBe('pathname');
        expect(routeMatcher.pattern.test(pluginPath)).toBe(true);
        expect(routeMatcher.pattern.test(`${pluginPath}/logs`)).toBe(true);
        expect(routeMatcher.pattern.test(`${pluginPath}-other`)).toBe(false);
        expect(routeMatcher.pattern.test(otherPluginPath)).toBe(false);
      }
    );

    test('initializes Faro without reading boot data or attributing a user', async () => {
      mockedGetFaroEnvironment.mockReturnValue({
        environment: 'prod',
        faroUrl: PROD_URL,
        appName: 'grafana-logsdrilldown-app-prod',
      });

      await initFaro();

      const lastCall = initializeFaroMock.mock.lastCall;
      if (lastCall == null) {
        throw new Error('expected initializeFaro to have been called');
      }

      expect(lastCall[0].user).toBeUndefined();
    });
  });

  describe('when called several times', () => {
    test('initializes Faro only once', async () => {
      mockedGetFaroEnvironment.mockReturnValue({
        environment: 'prod',
        faroUrl: PROD_URL,
        appName: 'grafana-logsdrilldown-app-prod',
      });

      await initFaro();
      await initFaro();

      expect(initializeFaro).toHaveBeenCalledTimes(1);
    });
  });
});
