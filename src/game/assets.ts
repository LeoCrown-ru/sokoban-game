import tilesetImg from '../assets/free-retro-tiny-farm/2_Standart/5_Tiles/TileSet.png';
import playerDownIdle from '../assets/free-retro-tiny-farm/2_Standart/1_Character/D_Idle.png';
import playerSideIdle from '../assets/free-retro-tiny-farm/2_Standart/1_Character/S_Idle.png';
import playerUpIdle from '../assets/free-retro-tiny-farm/2_Standart/1_Character/U_Idle.png';
import playerDownRun from '../assets/free-retro-tiny-farm/2_Standart/1_Character/D_Run.png';
import playerSideRun from '../assets/free-retro-tiny-farm/2_Standart/1_Character/S_Run.png';
import playerUpRun from '../assets/free-retro-tiny-farm/2_Standart/1_Character/U_Run.png';
import mimicBox from '../assets/free-retro-tiny-farm/2_Standart/3_Enemies/4_Mimic/Mimic.png';

export const AssetKeys = {
  TILESET: 'tileset',
  PLAYER_DOWN_IDLE: 'player_down_idle',
  PLAYER_SIDE_IDLE: 'player_side_idle',
  PLAYER_UP_IDLE: 'player_up_idle',
  PLAYER_DOWN_RUN: 'player_down_run',
  PLAYER_SIDE_RUN: 'player_side_run',
  PLAYER_UP_RUN: 'player_up_run',
  MIMIC_BOX: 'mimic_box'
};

export const AssetPaths = {
  [AssetKeys.TILESET]: tilesetImg,
  [AssetKeys.PLAYER_DOWN_IDLE]: playerDownIdle,
  [AssetKeys.PLAYER_SIDE_IDLE]: playerSideIdle,
  [AssetKeys.PLAYER_UP_IDLE]: playerUpIdle,
  [AssetKeys.PLAYER_DOWN_RUN]: playerDownRun,
  [AssetKeys.PLAYER_SIDE_RUN]: playerSideRun,
  [AssetKeys.PLAYER_UP_RUN]: playerUpRun,
  [AssetKeys.MIMIC_BOX]: mimicBox
};

export const SOKOBAN_FRAMES = {
  Floor: 26,
  Wall: 1,
  Box: 42,
  Target: 30,
  BoxOnTarget: 44
};
