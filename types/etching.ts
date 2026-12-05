type Point = [number, number];

type BrickEtching = {
  version: 1;
  brickColor: string;
  etchColor: string;
  mineId: number,
  strokes: Point[][];
};

export type { Point, BrickEtching }