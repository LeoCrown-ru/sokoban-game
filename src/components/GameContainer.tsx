import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene, GameScene } from '../game/scenes';

export const GameContainer: React.FC = () => {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'phaser-container',
      width: 800,
      height: 600,
      scene: [BootScene, GameScene],
      backgroundColor: '#1f2937',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    });

    return () => {
      game.destroy(true);
      initialized.current = false;
    };
  }, []);

  return <div id="phaser-container" className="w-full h-full" />;
};
