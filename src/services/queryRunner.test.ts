import { getLogCountExpr } from './queryRunner';

describe('getLogCountExpr', () => {
  it('omits parsers and JSON fields when there are no field filters', () => {
    const expr = getLogCountExpr(false);
    expect(expr).not.toContain('${jsonParser}');
    expect(expr).not.toContain('${logfmtParser}');
    expect(expr).not.toContain('${jsonFields}');
    expect(expr).toContain('${fields}');
  });

  it('keeps parsers when there are field filters', () => {
    const expr = getLogCountExpr(true);
    expect(expr).toContain('${jsonParser}');
    expect(expr).toContain('${jsonFields}');
    expect(expr).toContain('${logfmtParser}');
  });
});
