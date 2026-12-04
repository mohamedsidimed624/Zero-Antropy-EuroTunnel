
import type { Direction, Level, ArrowPath } from "../types";

export const controls = {
  ArrowUp: {
    vector: [0, -1],
    symbol: "↑",
    angle: -90,
  },
  ArrowLeft: {
    vector: [-1, 0],
    symbol: "←",
    angle: 180,
  },
  ArrowDown: {
    vector: [0, 1],
    symbol: "↓",
    angle: 90,
  },
  ArrowRight: {
    vector: [1, 0],
    symbol: "→",
    angle: 0,
  },
} satisfies Record<
  Direction,
  {
    vector: [number, number];
    symbol: string;
    angle: number;
  }
>;

export function isDirection(key: string): key is Direction {
  return Object.prototype.hasOwnProperty.call(controls, key);
}

type Point = {
  x: number;
  y: number;
};

type Shape =
  | "square"
  | "heart"
  | "butterfly"
  | "star"
  | "diamond";

const directions: Direction[] = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
];

// Générateur aléatoire reproductible
function createRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state =
      (Math.imul(state, 1664525) + 1013904223) >>> 0;

    return state / 4294967296;
  };
}

function key(x: number, y: number) {
  return `${x},${y}`;
}

// Définir les silhouettes
function insideShape(
  x: number,
  y: number,
  size: number,
  shape: Shape
): boolean {
  const nx = (x / (size - 1)) * 2 - 1;
  const ny = (y / (size - 1)) * 2 - 1;

  switch (shape) {
    case "heart": {
      const a = nx * 1.2;
      const b = -ny * 1.2 + 0.15;

      return (
        Math.pow(a * a + b * b - 1, 3) -
          a * a * b * b * b <= 0
      );
    }

    case "butterfly": {
      const wingX = Math.abs(nx);

      const upperWing =
        Math.pow((wingX - 0.48) / 0.53, 2) +
          Math.pow((ny + 0.38) / 0.55, 2) <= 1;

      const lowerWing =
        Math.pow((wingX - 0.38) / 0.42, 2) +
          Math.pow((ny - 0.4) / 0.53, 2) <= 1;

      const body =
        Math.abs(nx) < 0.09 &&
        Math.abs(ny) < 0.9;

      return upperWing || lowerWing || body;
    }

    case "star": {
      const angle = Math.atan2(ny, nx);
      const radius = Math.hypot(nx, ny);

      const limit =
        0.72 +
        0.23 * Math.cos(5 * (angle + Math.PI / 2));

      return radius <= limit;
    }

    case "diamond":
      return Math.abs(nx) + Math.abs(ny) <= 1.05;

    default:
      return true;
  }
}

// Vérifier la sortie d'une flèche
function exitIsFree(
  head: Point,
  direction: Direction,
  occupied: Set<string>,
  size: number
): boolean {
  const [dx, dy] = controls[direction].vector;

  let x = head.x + dx;
  let y = head.y + dy;

  while (
    x >= 0 &&
    y >= 0 &&
    x < size &&
    y < size
  ) {
    if (occupied.has(key(x, y))) {
      return false;
    }

    x += dx;
    y += dy;
  }

  return true;
}

// Générer des chemins imbriqués

function createLevel(
  size: number,
  seed: number,
  shape: Shape,
  maxLength: number
): Level {
  const random = createRandom(seed);

  const occupied = new Set<string>();
  const arrows: ArrowPath[] = [];
  const cells: Point[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (insideShape(x, y, size, shape)) {
        cells.push({ x, y });
      }
    }
  }

  function isFree(x: number, y: number): boolean {
    return (
      x >= 0 &&
      y >= 0 &&
      x < size &&
      y < size &&
      insideShape(x, y, size, shape) &&
      !occupied.has(key(x, y))
    );
  }

  while (occupied.size < cells.length) {
    const candidates: {
      head: Point;
      direction: Direction;
    }[] = [];

    for (const cell of cells) {
      if (!isFree(cell.x, cell.y)) continue;

      for (const direction of directions) {
        const [dx, dy] = controls[direction].vector;

        if (
          isFree(cell.x - dx, cell.y - dy) &&
          exitIsFree(
            cell,
            direction,
            occupied,
            size
          )
        ) {
          candidates.push({
            head: cell,
            direction,
          });
        }
      }
    }

    if (candidates.length === 0) break;

    // Les sorties des flèches existantes
    const exitCells = new Set<string>();

    for (const arrow of arrows) {
      const head = arrow.points[arrow.points.length - 1];

      const [dx, dy] = controls[arrow.direction].vector;

      let x = head.x + dx;
      let y = head.y + dy;

      while (
        x >= 0 &&
        y >= 0 &&
        x < size &&
        y < size
      ) {
        exitCells.add(key(x, y));
        x += dx;
        y += dy;
      }
    }

    let bestPath: Point[] = [];
    let bestDirection: Direction = "ArrowRight";
    let bestValue = -Infinity;

    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate =
        candidates[
          Math.floor(random() * candidates.length)
        ];

      const { head, direction } = candidate;

      const [dx, dy] = controls[direction].vector;

      const path: Point[] = [
        head,
        {
          x: head.x - dx,
          y: head.y - dy,
        },
      ];

      const visited = new Set(
        path.map((p) => key(p.x, p.y))
      );

      const forbidden = new Set<string>();

      let fx = head.x + dx;
      let fy = head.y + dy;

      while (
        fx >= 0 &&
        fy >= 0 &&
        fx < size &&
        fy < size
      ) {
        forbidden.add(key(fx, fy));
        fx += dx;
        fy += dy;
      }

      const targetLength =
  3+ Math.floor(random() * Math.min(4, maxLength - 2));

      while (path.length < targetLength) {
        const last = path[path.length - 1];
        const previous = path[path.length - 2];

        const options: {
          point: Point;
          value: number;
        }[] = [];

        for (const nextDirection of directions) {
          const [vx, vy] =
            controls[nextDirection].vector;

          const x = last.x + vx;
          const y = last.y + vy;
          const cellKey = key(x, y);

          if (
            !isFree(x, y) ||
            visited.has(cellKey) ||
            forbidden.has(cellKey)
          ) {
            continue;
          }

          let value = random() * 2;

          // Favoriser les lignes droites
          if (
            vx === last.x - previous.x &&
            vy === last.y - previous.y
          ) {
            value += 3;
          }

          // Rapprocher les chemins
          for (const d of directions) {
            const [ax, ay] = controls[d].vector;

            if (
              !isFree(x + ax, y + ay) ||
              visited.has(key(x + ax, y + ay))
            ) {
              value += 2;
            }
          }

          // Bloquer les autres flèches
          if (exitCells.has(cellKey)) {
            value += 5;
          }

          options.push({
            point: { x, y },
            value,
          });
        }

        if (options.length === 0) break;

        options.sort((a, b) => b.value - a.value);

        const next = options[0].point;

        path.push(next);
        visited.add(key(next.x, next.y));
      }

      let blockedCells = 0;
      let isolatedCells = 0;

      for (const point of path) {
        if (exitCells.has(key(point.x, point.y))) {
          blockedCells++;
        }
      }

      // Éviter les cases vides isolées
      for (const point of path) {
        for (const d of directions) {
          const [ax, ay] = controls[d].vector;

          const x = point.x + ax;
          const y = point.y + ay;

          if (
            !isFree(x, y) ||
            visited.has(key(x, y))
          ) {
            continue;
          }

          const hasNeighbor = directions.some((dir) => {
            const [bx, by] = controls[dir].vector;

            return (
              isFree(x + bx, y + by) &&
              !visited.has(key(x + bx, y + by))
            );
          });

          if (!hasNeighbor) {
            isolatedCells++;
          }
        }
      }

      const value =
        path.length * 5+
        blockedCells * 20-
        isolatedCells * 80;

      if (value > bestValue) {
        bestValue = value;
        bestPath = path;
        bestDirection = direction;
      }
    }

    if (bestPath.length < 2) break;

    for (const point of bestPath) {
      occupied.add(key(point.x, point.y));
    }

    arrows.push({
      id: arrows.length + 1,
      points: [...bestPath].reverse(),
      direction: bestDirection,
    });
  }

  return {
    columns: size,
    rows: size,
    arrows,
  };
}




// Configuration des 20 niveaux
const configurations: {
  size: number;
  shape: Shape;
  length: number;
}[] = [
  { size: 10, shape: "square", length: 6 },
  { size: 12, shape: "square", length: 7 },
  { size: 14, shape: "square", length: 8 },
  { size: 16, shape: "square", length: 9 },

  { size: 18, shape: "heart", length: 9 },
  { size: 20, shape: "heart", length: 10 },
  { size: 22, shape: "heart", length: 11 },
  { size: 24, shape: "heart", length: 12 },

  { size: 22, shape: "butterfly", length: 10 },
  { size: 24, shape: "butterfly", length: 11 },
  { size: 26, shape: "butterfly", length: 12 },
  { size: 28, shape: "butterfly", length: 13 },

  { size: 40, shape: "star", length: 12 },
  { size: 30, shape: "star", length: 13 },
  { size: 32, shape: "star", length: 14 },
  { size: 34, shape: "star", length: 15 },

  { size: 34, shape: "diamond", length: 14 },
  { size: 36, shape: "heart", length: 15 },
  { size: 38, shape: "butterfly", length: 16 },
  { size: 40, shape: "square", length: 18 },
];

// Un chemin occupe au moins deux cases.
export const maxArrowsPerLevel = Math.max(
  ...configurations.map((config) => (config.size * config.size) / 2)
);

/**
 * Générer une grille prend de 0,15 s à 1,5 s, environ 9 s pour les vingt : chaque niveau
 * est donc généré la première fois qu'il est joué, puis gardé. Lire `levels.length` ne coûte
 * rien ; parcourir le tableau (map, forEach...) génère tout.
 */
export const levels: readonly Level[] = configurations.reduce<Level[]>(
  (list, config, index) => {
    let level: Level | undefined;
    return Object.defineProperty(list, index, {
      enumerable: true,
      get: () =>
        (level ??= createLevel(
          config.size,
          2026 + index * 137,
          config.shape,
          config.length
        )),
    });
  },
  []
);
