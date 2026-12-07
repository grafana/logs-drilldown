import { isLogsVolumeView } from './LogsVolumeViewSwitch';

describe('isLogsVolumeView', () => {
  it.each(['volume', 'max', 'min'])('accepts %s', (value) => {
    expect(isLogsVolumeView(value)).toBe(true);
  });

  it.each([null, '', 'avg', 'MAX'])('rejects %p', (value) => {
    expect(isLogsVolumeView(value)).toBe(false);
  });
});
