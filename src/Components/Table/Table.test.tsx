import React, { ComponentProps } from 'react';

import { render } from '@testing-library/react';

import { LogsSortOrder, toDataFrame } from '@grafana/data';
import { Table as GrafanaTable } from '@grafana/ui';

import { TableAndContext } from './Table';

jest.mock('@grafana/ui', () => ({
  ...jest.requireActual('@grafana/ui'),
  Table: jest.fn(() => null),
}));

it('passes stable managed sorting alongside the legacy default and clears both together', () => {
  const props: ComponentProps<typeof TableAndContext> = {
    data: toDataFrame({ fields: [] }),
    height: 400,
    width: 800,
    logsFrame: {} as ComponentProps<typeof TableAndContext>['logsFrame'],
    logsSortOrder: LogsSortOrder.Descending,
    onResize: jest.fn(),
    sortBy: { fieldName: 'rank', desc: false },
  };
  const { rerender } = render(<TableAndContext {...props} />);
  const latestProps = () => jest.mocked(GrafanaTable).mock.calls.at(-1)?.[0];
  const first = latestProps();
  expect(first).toEqual(
    expect.objectContaining({
      initialSortBy: [{ displayName: 'rank', desc: false }],
      sortBy: [{ displayName: 'rank', desc: false }],
      sortByBehavior: 'managed',
    })
  );

  rerender(<TableAndContext {...props} width={900} sortBy={{ fieldName: 'rank', desc: false }} />);
  expect(latestProps()?.initialSortBy).toBe(first?.initialSortBy);

  rerender(<TableAndContext {...props} sortBy={{ fieldName: 'rank', desc: true }} />);
  expect(latestProps()).toEqual(
    expect.objectContaining({
      initialSortBy: [{ displayName: 'rank', desc: true }],
      sortBy: [{ displayName: 'rank', desc: true }],
    })
  );

  rerender(<TableAndContext {...props} sortBy={undefined} />);
  expect(latestProps()).toEqual(expect.objectContaining({ initialSortBy: [], sortBy: [], sortByBehavior: 'managed' }));
});
