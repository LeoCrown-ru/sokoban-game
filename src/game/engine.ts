import { TileType, Position, GameMap, LevelDetail } from '../types';

export class GameEngine {
  public map: GameMap;
  public steps: number = 0;
  public levelId: number = 0;
  private initialMapString: string = '';
  private initialTargetsJson: string = '';

  constructor() {
    this.map = {
      width: 0,
      height: 0,
      tiles: [],
      playerPos: { x: 0, y: 0 },
      targets: []
    };
  }

  public loadLevel(levelData: LevelDetail): void {
    this.levelId = levelData.level_id;
    this.initialMapString = levelData.map_string;
    this.initialTargetsJson = levelData.targets_json;
    this.reset();
  }

  public reset(): void {
    this.steps = 0;
    if (!this.initialMapString) return;

    try {
      const rawMap: number[][] = JSON.parse(this.initialMapString);

      const height = rawMap.length;
      const width = height > 0 ? rawMap[0].length : 0;
      
      let playerPos: Position = { x: 0, y: 0 };
      const tiles: TileType[][] = [];
      const targets: Position[] = [];

      for (let y = 0; y < height; y++) {
        const row: TileType[] = [];
        for (let x = 0; x < width; x++) {
          const t = rawMap[y][x];
          row.push(t as TileType);
          
          if (t === TileType.Player || t === TileType.PlayerOnTarget) {
            playerPos = { x, y };
          }
          if (t === TileType.Target || t === TileType.PlayerOnTarget || t === TileType.BoxOnTarget) {
            targets.push({ x, y });
          }
        }
        tiles.push(row);
      }

      this.map = {
        width,
        height,
        tiles,
        playerPos,
        targets
      };
    } catch (e) {
      console.error('Failed to parse level data:', e);
    }
  }

  public move(direction: 'up' | 'down' | 'left' | 'right'): boolean {
    const { x, y } = this.map.playerPos;
    let dx = 0, dy = 0;
    if (direction === 'up') dy = -1;
    if (direction === 'down') dy = 1;
    if (direction === 'left') dx = -1;
    if (direction === 'right') dx = 1;

    const nx = x + dx;
    const ny = y + dy;

    if (!this.isValidPos(nx, ny)) return false;

    const targetTile = this.map.tiles[ny][nx];

    // Hit a wall
    if (targetTile === TileType.Wall) return false;

    // Hit a box
    if (targetTile === TileType.Box || targetTile === TileType.BoxOnTarget) {
      const nnx = nx + dx;
      const nny = ny + dy;
      
      if (!this.isValidPos(nnx, nny)) return false;
      
      const nextTargetTile = this.map.tiles[nny][nnx];
      // Cannot push box if there's a wall or another box behind it
      if (
        nextTargetTile === TileType.Wall || 
        nextTargetTile === TileType.Box || 
        nextTargetTile === TileType.BoxOnTarget
      ) {
        return false;
      }

      // Move box
      const isNextTarget = this.isTarget(nnx, nny);
      this.map.tiles[nny][nnx] = isNextTarget ? TileType.BoxOnTarget : TileType.Box;

      // Update current box pos to empty or target
      const isCurrentTarget = this.isTarget(nx, ny);
      this.map.tiles[ny][nx] = isCurrentTarget ? TileType.Floor : TileType.Floor; // Wait, will update to Player/PlayerOnTarget below
    }

    // Move player
    const isOldTarget = this.isTarget(x, y);
    this.map.tiles[y][x] = isOldTarget ? TileType.Target : TileType.Floor;

    const isNewTarget = this.isTarget(nx, ny);
    this.map.tiles[ny][nx] = isNewTarget ? TileType.PlayerOnTarget : TileType.Player;

    this.map.playerPos = { x: nx, y: ny };
    this.steps++;
    
    return true;
  }

  public checkVictory(): boolean {
    // Check if all targets have a BoxOnTarget
    if (this.map.targets.length === 0) return false;
    for (const target of this.map.targets) {
      if (this.map.tiles[target.y][target.x] !== TileType.BoxOnTarget) {
        return false;
      }
    }
    return true;
  }

  private isValidPos(x: number, y: number): boolean {
    return x >= 0 && x < this.map.width && y >= 0 && y < this.map.height;
  }

  private isTarget(x: number, y: number): boolean {
    return this.map.targets.some(t => t.x === x && t.y === y);
  }
}
