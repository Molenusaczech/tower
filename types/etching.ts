type Point = [number, number];

type BrickEtching = {
  version: 1;
  brickColor: string;
  etchColor: string;
  strokes: Point[][];
};

export type { Point, BrickEtching }