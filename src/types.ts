export enum TileType {
  Floor = 0,
  Wall = 1,
  Player = 2,
  Box = 3,
  Target = 4,
  PlayerOnTarget = 5,
  BoxOnTarget = 6
}

export interface Position {
  x: number;
  y: number;
}

export interface GameMap {
  width: number;
  height: number;
  tiles: TileType[][];
  playerPos: Position;
  targets: Position[];
}

export interface LevelInfo {
  level_id: number;
  level_name: string;
}

export interface LevelDetail extends LevelInfo {
  width: number;
  height: number;
  map_string: string;
  targets_json: string;
}

export interface RecordSubmit {
  userId: string;
  levelId: number;
  steps: number;
}

export interface RankItem {
  username: string;
  min_steps: number;
  finish_time: string;
}
