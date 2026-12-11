export interface ChartPoint {
  x: number;
  y: number;
}

const format = (value: number) => value.toFixed(1);

/**
 * Builds a smooth SVG path through `points` using a Catmull-Rom spline
 * expressed as cubic Béziers.
 *
 * Straight `L` segments make dense intraday series look like sawteeth; this
 * rounds every corner so trend lines read as calm, professional curves. The
 * `tension` argument (0 = straight lines, 1 = full Catmull-Rom) can be dialled
 * down to keep the curve from overshooting sharp local peaks.
 */
export function smoothPath(points: ChartPoint[], tension = 0.5): string {
  if (points.length === 0) return '';

  const first = points[0];
  if (points.length === 1) return `M ${format(first.x)} ${format(first.y)}`;
  if (points.length === 2) {
    return `M ${format(first.x)} ${format(first.y)} L ${format(points[1].x)} ${format(points[1].y)}`;
  }

  const segments = [`M ${format(first.x)} ${format(first.y)}`];

  for (let i = 0; i < points.length - 1; i++) {
    const previous = points[i - 1] ?? points[i];
    const current = points[i];
    const next = points[i + 1];
    const afterNext = points[i + 2] ?? next;

    const control1x = current.x + ((next.x - previous.x) / 6) * tension;
    const control1y = current.y + ((next.y - previous.y) / 6) * tension;
    const control2x = next.x - ((afterNext.x - current.x) / 6) * tension;
    const control2y = next.y - ((afterNext.y - current.y) / 6) * tension;

    segments.push(
      `C ${format(control1x)} ${format(control1y)}, ${format(control2x)} ${format(control2y)}, ${format(next.x)} ${format(next.y)}`,
    );
  }

  return segments.join(' ');
}
