import Phaser from 'phaser';
import { AssetKeys, AssetPaths, SOKOBAN_FRAMES } from './assets';
import { GameEngine } from './engine';
import { EventBus } from './EventBus';
import { DataService } from '../services/dataService';
import { TileType } from '../types';
import { useGameStore } from '../store/useGameStore';

const TILE_SIZE = 48; // 8 * 6

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.image('custom_box', 'https://miaoda-conversation-file.cdn.bcebos.com/user-bw91927nas5c/app-bw9k0am8188x/20260526/ScreenShot_2026-05-26_110215_836.png');
    this.load.image('custom_target', 'https://miaoda-conversation-file.cdn.bcebos.com/user-bw91927nas5c/app-bw9k0am8188x/20260526/%E9%BB%91.png');
    this.load.spritesheet(AssetKeys.TILESET, AssetPaths[AssetKeys.TILESET], { frameWidth: 8, frameHeight: 8 });
    this.load.spritesheet(AssetKeys.PLAYER_DOWN_IDLE, AssetPaths[AssetKeys.PLAYER_DOWN_IDLE], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.PLAYER_SIDE_IDLE, AssetPaths[AssetKeys.PLAYER_SIDE_IDLE], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.PLAYER_UP_IDLE, AssetPaths[AssetKeys.PLAYER_UP_IDLE], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.PLAYER_DOWN_RUN, AssetPaths[AssetKeys.PLAYER_DOWN_RUN], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.PLAYER_SIDE_RUN, AssetPaths[AssetKeys.PLAYER_SIDE_RUN], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.PLAYER_UP_RUN, AssetPaths[AssetKeys.PLAYER_UP_RUN], { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet(AssetKeys.MIMIC_BOX, AssetPaths[AssetKeys.MIMIC_BOX], { frameWidth: 16, frameHeight: 16 });

    this.load.on('loaderror', (fileObj: any) => {
      console.error('Failed to load asset', fileObj);
    });
  }

  create() {
    // Create Animations
    this.anims.create({ key: 'walk_down', frames: this.anims.generateFrameNumbers(AssetKeys.PLAYER_DOWN_RUN, { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'walk_up', frames: this.anims.generateFrameNumbers(AssetKeys.PLAYER_UP_RUN, { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'walk_side', frames: this.anims.generateFrameNumbers(AssetKeys.PLAYER_SIDE_RUN, { start: 0, end: 3 }), frameRate: 8, repeat: -1 });

    this.scene.start('GameScene');
  }
}

export class GameScene extends Phaser.Scene {
  private engine: GameEngine;
  private playerSprite: Phaser.GameObjects.Sprite | null = null;
  private tileGroup: Phaser.GameObjects.Group | null = null;
  private keys: any;
  private mapContainer: Phaser.GameObjects.Container | null = null;
  
  private lastMoveTime = 0;
  private moveDelay = 150; // ms between moves
  private isLoading = false;

  constructor() {
    super('GameScene');
    this.engine = new GameEngine();
  }

  create() {
    this.keys = this.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D') as any;
    
    EventBus.on('load-level', this.handleLoadLevel, this);
    EventBus.on('reset-level', this.handleReset, this);
    
    // Check if store already has a level set
    const currentId = useGameStore.getState().currentLevelId;
    if (currentId) {
      this.handleLoadLevel(currentId);
    }
  }

  async handleLoadLevel(levelId: number) {
    if (this.isLoading) return;
    this.isLoading = true;
    
    try {
      const levelDetail = await DataService.fetchLevelDetail(levelId);
      if (levelDetail) {
        this.engine.loadLevel(levelDetail);
        this.renderMap();
        useGameStore.getState().setSteps(0);
        useGameStore.getState().setVictory(false);
      } else {
        console.error('Failed to load level detail for id', levelId);
      }
    } finally {
      this.isLoading = false;
    }
  }

  handleReset() {
    if (this.isLoading || !this.engine.map.width) return;
    this.engine.reset();
    this.renderMap();
    useGameStore.getState().setSteps(0);
    useGameStore.getState().setVictory(false);
  }

  renderMap() {
    if (this.mapContainer) {
      this.mapContainer.destroy();
    }
    
    const { width, height, tiles, targets } = this.engine.map;
    this.mapContainer = this.add.container(0, 0);
    this.tileGroup = this.add.group();

    // Center map
    const mapPixelWidth = width * TILE_SIZE;
    const mapPixelHeight = height * TILE_SIZE;
    const gameWidth = this.sys.game.config.width as number;
    const gameHeight = this.sys.game.config.height as number;
    
    this.mapContainer.setPosition(
      (gameWidth - mapPixelWidth) / 2,
      (gameHeight - mapPixelHeight) / 2
    );

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const type = tiles[y][x];
        
        // Base floor
        const floor = this.add.image(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, AssetKeys.TILESET, SOKOBAN_FRAMES.Floor)
          .setScale(6);
        this.mapContainer.add(floor);

        // Targets
        if (targets.some(t => t.x === x && t.y === y)) {
          const target = this.add.image(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, 'custom_target');
          target.setDisplaySize(TILE_SIZE, TILE_SIZE);
          this.mapContainer.add(target);
        }

        // Walls
        if (type === TileType.Wall) {
          const wall = this.add.image(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, AssetKeys.TILESET, SOKOBAN_FRAMES.Wall)
            .setScale(6);
          this.mapContainer.add(wall);
        }

        // Boxes
        if (type === TileType.Box || type === TileType.BoxOnTarget) {
          const box = this.add.image(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, 'custom_box');
          box.setDisplaySize(TILE_SIZE, TILE_SIZE);
          if (type === TileType.BoxOnTarget) {
            box.setTint(0x88ff88);
          }
          box.setData('isBox', true);
          this.mapContainer.add(box);
        }

        // Player
        if (type === TileType.Player || type === TileType.PlayerOnTarget) {
          this.playerSprite = this.add.sprite(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, AssetKeys.PLAYER_DOWN_IDLE, 0)
            .setScale(2);
          this.playerSprite.setData('isPlayer', true);
          this.mapContainer.add(this.playerSprite);
        }
      }
    }
  }

  syncMap() {
    if (!this.mapContainer) return;
    
    // Remember current animation state
    let animKey = '';
    let flipX = false;
    if (this.playerSprite && this.playerSprite.active && this.playerSprite.anims && this.playerSprite.anims.isPlaying) {
      animKey = this.playerSprite.anims.currentAnim?.key || '';
      flipX = this.playerSprite.flipX;
    }

    // Destroy all old boxes and player
    const toDestroy = this.mapContainer.list.filter(child => child.getData('isBox') || child.getData('isPlayer'));
    toDestroy.forEach(child => child.destroy());

    const { width, height, tiles } = this.engine.map;
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const type = tiles[y][x];

        // Boxes
        if (type === TileType.Box || type === TileType.BoxOnTarget) {
          const box = this.add.image(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, 'custom_box');
          box.setDisplaySize(TILE_SIZE, TILE_SIZE);
          if (type === TileType.BoxOnTarget) {
            box.setTint(0x88ff88);
          }
          box.setData('isBox', true);
          this.mapContainer.add(box);
        }

        // Player
        if (type === TileType.Player || type === TileType.PlayerOnTarget) {
          this.playerSprite = this.add.sprite(x * TILE_SIZE + TILE_SIZE/2, y * TILE_SIZE + TILE_SIZE/2, AssetKeys.PLAYER_DOWN_IDLE, 0)
            .setScale(2);
          this.playerSprite.setData('isPlayer', true);
          this.mapContainer.add(this.playerSprite);
          
          if (animKey) {
            this.playerSprite.play(animKey, true);
            this.playerSprite.setFlipX(flipX);
          }
        }
      }
    }
  }

  update(time: number, delta: number) {
    if (!this.engine.map.width || useGameStore.getState().isVictory || this.isLoading) return;
    
    if (time - this.lastMoveTime < this.moveDelay) return;

    let moved = false;
    let dir: 'up'|'down'|'left'|'right' | null = null;

    if (this.keys.UP.isDown || this.keys.W.isDown) { dir = 'up'; }
    else if (this.keys.DOWN.isDown || this.keys.S.isDown) { dir = 'down'; }
    else if (this.keys.LEFT.isDown || this.keys.A.isDown) { dir = 'left'; }
    else if (this.keys.RIGHT.isDown || this.keys.D.isDown) { dir = 'right'; }

    if (dir) {
      moved = this.engine.move(dir);
      
      // Update player visual regardless of actual movement logic for feedback
      if (this.playerSprite) {
        if (dir === 'up') {
          this.playerSprite.play('walk_up', true);
          this.playerSprite.setFlipX(false);
        } else if (dir === 'down') {
          this.playerSprite.play('walk_down', true);
          this.playerSprite.setFlipX(false);
        } else if (dir === 'left') {
          this.playerSprite.play('walk_side', true);
          this.playerSprite.setFlipX(true);
        } else if (dir === 'right') {
          this.playerSprite.play('walk_side', true);
          this.playerSprite.setFlipX(false);
        }
      }
      
      this.lastMoveTime = time;

      if (moved) {
        this.syncMap();
        useGameStore.getState().setSteps(this.engine.steps);

        if (this.engine.checkVictory()) {
          useGameStore.getState().setVictory(true);
          EventBus.emit('level-completed', {
            levelId: this.engine.levelId,
            steps: this.engine.steps
          });
        }
      }
    } else {
      if (this.playerSprite && this.playerSprite.anims.isPlaying) {
        this.playerSprite.stop();
        // Reset to idle frame based on last anim
        const currentAnim = this.playerSprite.anims.currentAnim?.key;
        if (currentAnim === 'walk_up') this.playerSprite.setTexture(AssetKeys.PLAYER_UP_IDLE, 0);
        else if (currentAnim === 'walk_down') this.playerSprite.setTexture(AssetKeys.PLAYER_DOWN_IDLE, 0);
        else if (currentAnim === 'walk_side') this.playerSprite.setTexture(AssetKeys.PLAYER_SIDE_IDLE, 0);
      }
    }
  }

  shutdown() {
    EventBus.off('load-level', this.handleLoadLevel, this);
    EventBus.off('reset-level', this.handleReset, this);
  }
}
