import { BOARD_SIZE, type Difficulty, type Position } from './types';
import { inBounds } from './board';

export type AIStatus = 'unknown' | 'miss' | 'hit' | 'sunk';

export type AIResult = {
  position: Position;
  outcome: 'miss' | 'hit' | 'sunk';
  sunkShipCells?: Position[];
};

export class HuntTargetAI {
  private status: AIStatus[][];
  private hitStack: Position[] = [];
  private targets: Set<string> = new Set();
  private remainingShips: Map<number, number> = new Map();
  public difficulty: Difficulty;

  constructor(fleetSizes: number[], difficulty: Difficulty = 'hard') {
    this.difficulty = difficulty;
    this.status = Array.from({ length: BOARD_SIZE }, () =>
      Array.from({ length: BOARD_SIZE }, () => 'unknown' as AIStatus)
    );
    for (const size of fleetSizes) {
      this.remainingShips.set(size, (this.remainingShips.get(size) || 0) + 1);
    }
  }

  getStatus(pos: Position): AIStatus {
    return this.status[pos.row][pos.col];
  }

  private key(pos: Position): string {
    return `${pos.row},${pos.col}`;
  }

  private parseKey(k: string): Position {
    const [row, col] = k.split(',').map(Number);
    return { row, col };
  }

  private lineExtensionScore(pos: Position): number {
    const dirs = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];
    let score = 0;
    for (const d of dirs) {
      const adjacent: Position = { row: pos.row + d.row, col: pos.col + d.col };
      if (!inBounds(adjacent)) continue;
      const st = this.status[adjacent.row][adjacent.col];
      if (st === 'hit') {
        score += 10;
        const beyond: Position = { row: pos.row + d.row * 2, col: pos.col + d.col * 2 };
        if (inBounds(beyond) && this.status[beyond.row][beyond.col] === 'hit') {
          score += 5;
        }
      }
    }
    return score;
  }

  private minRemainingSize(): number {
    let min = Infinity;
    for (const [size, count] of this.remainingShips) {
      if (count > 0 && size < min) min = size;
    }
    return min === Infinity ? 2 : min;
  }

  private unknownCells(): Position[] {
    const cells: Position[] = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (this.status[row][col] === 'unknown') {
          cells.push({ row, col });
        }
      }
    }
    return cells;
  }

  private pickRandom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  nextMove(): Position {
    const targetList = Array.from(this.targets)
      .map(this.parseKey)
      .filter((pos) => this.status[pos.row][pos.col] === 'unknown');

    if (targetList.length > 0) {
      if (this.difficulty === 'easy') {
        return this.pickRandom(targetList);
      }

      targetList.sort((a, b) => this.lineExtensionScore(b) - this.lineExtensionScore(a));

      const bestScore = this.lineExtensionScore(targetList[0]);
      const bestTargets = targetList.filter((p) => this.lineExtensionScore(p) === bestScore);
      return this.pickRandom(bestTargets);
    }

    const unknown = this.unknownCells();
    if (unknown.length === 0) {
      throw new Error('AI has no remaining unknown cells; internal status is inconsistent');
    }

    if (this.difficulty === 'easy') {
      return this.pickRandom(unknown);
    }

    const spacing = this.minRemainingSize();
    const parityCells = unknown.filter((pos) => (pos.row + pos.col) % spacing === 0);
    const huntPool = parityCells.length > 0 ? parityCells : unknown;
    return this.pickRandom(huntPool);
  }

  update(result: AIResult): void {
    const { row, col } = result.position;
    if (result.outcome === 'miss') {
      this.status[row][col] = 'miss';
      this.targets.delete(this.key(result.position));
      return;
    }

    this.status[row][col] = 'hit';
    this.hitStack.push({ row, col });
    this.targets.delete(this.key(result.position));

    const dirs = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];

    for (const d of dirs) {
      const p = { row: row + d.row, col: col + d.col };
      if (inBounds(p) && this.status[p.row][p.col] === 'unknown') {
        this.targets.add(this.key(p));
      }
    }

    if (result.outcome === 'sunk' && result.sunkShipCells) {
      for (const p of result.sunkShipCells) {
        this.status[p.row][p.col] = 'sunk';
        this.targets.delete(this.key(p));

        for (const d of dirs) {
          const n = { row: p.row + d.row, col: p.col + d.col };
          if (inBounds(n) && this.status[n.row][n.col] === 'unknown') {
            this.targets.delete(this.key(n));
          }
        }
      }

      const length = result.sunkShipCells.length;
      const count = this.remainingShips.get(length) || 0;
      if (count > 0) {
        const next = count - 1;
        if (next === 0) {
          this.remainingShips.delete(length);
        } else {
          this.remainingShips.set(length, next);
        }
      }

      this.hitStack = this.hitStack.filter(
        (p) => !result.sunkShipCells!.some((s) => s.row === p.row && s.col === p.col)
      );
    }

    if (this.targets.size === 0 && this.hitStack.length > 0) {
      for (const hit of this.hitStack) {
        for (const d of dirs) {
          const p = { row: hit.row + d.row, col: hit.col + d.col };
          if (inBounds(p) && this.status[p.row][p.col] === 'unknown') {
            this.targets.add(this.key(p));
          }
        }
      }
    }
  }
}
