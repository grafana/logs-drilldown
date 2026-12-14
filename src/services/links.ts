import { toUtc, urlUtil } from '@grafana/data';
import { locationService } from '@grafana/runtime';
import { SceneTimeRangeLike } from '@grafana/scenes';

// Returns the current URL with absolute time range, as in Grafana Explore.
export const constructAbsoluteUrl = (timeRange: SceneTimeRangeLike): string => {
  const from = toUtc(timeRange.state.value.from);
  const to = toUtc(timeRange.state.value.to);
  const location = locationService.getLocation();
  const searchParams = urlUtil.getUrlSearchParams();
  searchParams['from'] = from.toISOString();
  searchParams['to'] = to.toISOString();
  return urlUtil.renderUrl(location.pathname, searchParams);
};
