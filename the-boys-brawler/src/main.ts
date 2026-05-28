import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { BattleScene } from './scenes/BattleScene';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.WEBGL,
    parent: 'game-container',
    width: 1280,
    height: 720,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1200, x: 0 },
            debug: false // Set to true to see hitboxes
        }
    },
    scene: [BootScene, MenuScene, BattleScene],
    backgroundColor: '#000000',
    pixelArt: false, // We want high-res comic style, not pixel art
};

const game = new Phaser.Game(config);

export default game;
