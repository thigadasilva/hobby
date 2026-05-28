import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        // Title
        this.add.text(width / 2, height / 3, 'THE BOYS: BRAWLER', {
            fontFamily: 'Impact',
            fontSize: '80px',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 10
        }).setOrigin(0.5);

        // Start button
        const startBtn = this.add.text(width / 2, height / 2 + 100, 'FIGHT! (Press Space or Click)', {
            fontFamily: 'Impact',
            fontSize: '40px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Hover effects
        startBtn.on('pointerover', () => startBtn.setColor('#ffff00'));
        startBtn.on('pointerout', () => startBtn.setColor('#ffffff'));

        // Start on click or space
        startBtn.on('pointerdown', () => this.startGame());
        this.input.keyboard?.once('keydown-SPACE', () => this.startGame());
    }

    startGame() {
        this.scene.start('BattleScene');
    }
}
