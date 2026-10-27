// 2D 좌표 값 객체
// 미터(m) <-> 픽셀(px) 변환 및 유클리드 거리 계산

export const PIXELS_PER_METER = 64;

export interface Point2D {
  x: number; // px
  y: number; // px
}

export class Coordinate2D {
  readonly x: number;
  readonly y: number;

  constructor(xPx: number, yPx: number) {
    this.x = xPx;
    this.y = yPx;
  }

  static fromMeters(xM: number, yM: number): Coordinate2D {
    return new Coordinate2D(xM * PIXELS_PER_METER, yM * PIXELS_PER_METER);
  }

  toMeters(): { x: number; y: number } {
    return {
      x: this.x / PIXELS_PER_METER,
      y: this.y / PIXELS_PER_METER,
    };
  }

  distanceTo(other: Coordinate2D): number {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  distanceToInMeters(other: Coordinate2D): number {
    return this.distanceTo(other) / PIXELS_PER_METER;
  }

  toPoint(): Point2D {
    return { x: this.x, y: this.y };
  }
}

/**
 * 두 Point2D 사이의 유클리드 거리를 미터로 계산
 * d(Pi, Pj) = sqrt((xi - xj)² + (yi - yj)²) / PIXELS_PER_METER
 */
export function calculateDistanceInMeters(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy) / PIXELS_PER_METER;
}

/**
 * 두 Point2D 사이의 유클리드 거리를 픽셀로 계산
 */
export function calculateDistanceInPixels(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
