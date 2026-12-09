import React from 'react';

import { act, render, screen } from '@testing-library/react';
import { of } from 'rxjs';

import { IndexScene } from './IndexScene';
import { LayoutScene } from './LayoutScene';
import { getDataSourceVariable } from 'services/variableGetters';

jest.mock('../../module', () => ({ plugin: { meta: { jsonData: {} } } }));

describe('IndexScene datasource discovery', () => {
  beforeEach(() => {
    jest.spyOn(LayoutScene.prototype, 'onActivate').mockImplementation(() => {});
    jest.spyOn(LayoutScene, 'Component').mockImplementation(() => <div>Logs content</div>);
  });

  afterEach(() => {
    jest.mocked(LayoutScene.prototype.onActivate).mockRestore();
    jest.mocked(LayoutScene.Component).mockRestore();
  });

  it.each([undefined, true])('waits for datasource discovery before mounting the layout with loading=%s', (loading) => {
    const scene = new IndexScene({ datasourceUid: 'loki-uid' });
    const datasource = getDataSourceVariable(scene);
    datasource.setState({ loading });

    render(<IndexScene.Component model={scene} />);

    expect(screen.queryByText('Welcome to Grafana Logs Drilldown')).not.toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Logs content')).not.toBeInTheDocument();

    jest.spyOn(datasource, 'getValueOptions').mockReturnValue(of([{ label: 'Loki', value: 'loki-uid' }]));
    act(() => {
      datasource.validateAndUpdate().subscribe();
    });

    expect(screen.getByText('Logs content')).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.queryByText('Welcome to Grafana Logs Drilldown')).not.toBeInTheDocument();
  });

  it('keeps the layout visible while refreshing resolved datasources', () => {
    const scene = new IndexScene({ datasourceUid: 'loki-uid' });
    getDataSourceVariable(scene).setState({
      options: [{ label: 'Loki', value: 'loki-uid' }],
      loading: true,
    });

    render(<IndexScene.Component model={scene} />);

    expect(screen.getByText('Logs content')).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.queryByText('Welcome to Grafana Logs Drilldown')).not.toBeInTheDocument();
  });

  it('shows the empty state when datasource discovery finishes without Loki', () => {
    const scene = new IndexScene({ datasourceUid: 'loki-uid' });
    const datasource = getDataSourceVariable(scene);

    render(<IndexScene.Component model={scene} />);

    expect(screen.queryByText('Welcome to Grafana Logs Drilldown')).not.toBeInTheDocument();

    jest.spyOn(datasource, 'getValueOptions').mockReturnValue(of([]));
    act(() => {
      datasource.validateAndUpdate().subscribe();
    });

    expect(screen.getByText('Welcome to Grafana Logs Drilldown')).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.queryByText('Logs content')).not.toBeInTheDocument();
  });
});
