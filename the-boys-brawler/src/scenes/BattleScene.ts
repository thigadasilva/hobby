import Phaser from 'phaser';
import { Homelander } from '../entities/Homelander';
import { BillyButcher } from '../entities/BillyButcher';

export class BattleScene extends Phaser.Scene {
    private player!: Homelander;
    private enemy!: BillyButcher;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    
    // Inputs
    private attackKey!: Phaser.Input.Keyboard.Key;
    private laserKey!: Phaser.Input.Keyboard.Key;
    private ultimateKey!: Phaser.Input.Keyboard.Key;
    private flightKey!: Phaser.Input.Keyboard.Key;
    
    // UI Elements
    private uiGraphics!: Phaser.GameObjects.Graphics;
    private timerText!: Phaser.GameObjects.Text;
    private timeLeft: number = 99;

    // Match State
    private p1Wins: number = 0;
    private p2Wins: number = 0;
    private roundState: 'fighting' | 'over' = 'fighting';

    constructor() {
        super({ key: 'BattleScene' });
    }

    init() {
        this.p1Wins = 0;
        this.p2Wins = 0;
        this.roundState = 'fighting';
        this.timeLeft = 99;
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        // Background
        this.add.rectangle(0, 0, width, height, 0x111111).setOrigin(0);
        
        // Chão: uma barra fina no fundo da tela
        // Centro em height-10, altura 20 → superfície exata em height-20
        const floor = this.add.rectangle(width / 2, height - 10, width, 20, 0x555555);
        this.physics.add.existing(floor, true);

        // Fighters: spawn acima do chão. A gravidade os puxa para a superfície.
        this.player = new Homelander(this, width / 2 - 300, height - 300);
        this.enemy = new BillyButcher(this, width / 2 + 300, height - 300);
        this.enemy.setFlipX(true);
        this.enemy.isFacingRight = false;

        // Collisions
        this.physics.add.collider(this.player, floor);
        this.physics.add.collider(this.enemy, floor);
        this.physics.add.collider(this.player, this.enemy);

        // Input
        if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
            this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
            this.laserKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
            this.ultimateKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
            this.flightKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
        }

        // Setup UI
        this.uiGraphics = this.add.graphics();
        
        // Portraits
        const p1Portrait = this.add.image(20, 20, 'hl_portrait').setOrigin(0, 0);
        p1Portrait.setDisplaySize(100, 100);
        const p2Portrait = this.add.image(width - 20, 20, 'butcher_portrait').setOrigin(1, 0);
        p2Portrait.setDisplaySize(100, 100);
        
        // Timer Text (Center)
        this.timerText = this.add.text(width / 2, 60, '99', {
            fontFamily: 'Impact', 
            fontSize: '72px', 
            color: '#ffffff', 
            stroke: '#aa00ff', 
            strokeThickness: 8
        }).setOrigin(0.5);

        // Names
        this.add.text(140, 20, 'HOMELANDER', { fontFamily: 'Arial', fontSize: '24px', fontStyle: 'bold', color: '#ffffff' });
        this.add.text(width - 140, 20, 'BILLY BUTCHER', { fontFamily: 'Arial', fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(1, 0);

        // Health Bar Multiplier Texts
        (this as any).p1BarText = this.add.text(140, 52, '3x', { fontFamily: 'Impact', fontSize: '24px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 });
        (this as any).p2BarText = this.add.text(width - 140, 52, '3x', { fontFamily: 'Impact', fontSize: '24px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 }).setOrigin(1, 0);

        // Controls hint (bottom)
        this.add.text(width / 2, height - 60, 'Arrows: Move | SPACE: Punch | C: Laser | F: Fly | X: Ultimate', { 
            fontFamily: 'Arial', fontSize: '18px', color: '#aaaaaa' 
        }).setOrigin(0.5);

        this.drawUI();

        // Timer event
        this.time.addEvent({
            delay: 1000,
            callback: () => {
                if (this.timeLeft > 0 && this.roundState === 'fighting') {
                    this.timeLeft--;
                    this.timerText.setText(this.timeLeft.toString());
                }
            },
            loop: true
        });
    }

    private drawUI() {
        const width = this.scale.width;
        const height = this.scale.height;
        this.uiGraphics.clear();

        // Helper para a lógica de 3 barras
        const getBarData = (hp: number, maxHp: number) => {
            const barsCount = 3;
            const hpPerBar = maxHp / barsCount;
            const hpBounded = Math.max(0, Math.min(hp, maxHp));
            let currentBar = Math.ceil(hpBounded / hpPerBar);
            if (currentBar === 0) currentBar = 1;
            
            let hpInCurrentBar = hpBounded % hpPerBar;
            if (hpInCurrentBar === 0 && hpBounded > 0) hpInCurrentBar = hpPerBar;
            if (hpBounded === 0) hpInCurrentBar = 0;
            
            const ratio = hpInCurrentBar / hpPerBar;
            
            let bgColor, fillColor;
            if (currentBar === 3) {
                bgColor = 0xffaa00; // Yellow
                fillColor = 0x00ff00; // Green
            } else if (currentBar === 2) {
                bgColor = 0xff0000; // Red
                fillColor = 0xffaa00; // Yellow
            } else {
                bgColor = 0x330000; // Dark Red
                fillColor = 0xff0000; // Red
            }
            return { currentBar, ratio, bgColor, fillColor };
        };

        const p1Data = getBarData(this.player.hp, this.player.maxHp);
        const p2Data = getBarData(this.enemy.hp, this.enemy.maxHp);

        // Update multiplier texts
        if ((this as any).p1BarText) (this as any).p1BarText.setText(p1Data.currentBar + 'x');
        if ((this as any).p2BarText) (this as any).p2BarText.setText(p2Data.currentBar + 'x');

        // P1 Health Bar Background (Left)
        const p1StartX = 130;
        const p1TopRight = width / 2 - 80;
        const p1BotRight = width / 2 - 100;
        
        this.uiGraphics.fillStyle(p1Data.bgColor);
        this.uiGraphics.beginPath();
        this.uiGraphics.moveTo(p1StartX, 50);
        this.uiGraphics.lineTo(p1TopRight, 50);
        this.uiGraphics.lineTo(p1BotRight, 80);
        this.uiGraphics.lineTo(p1StartX, 80);
        this.uiGraphics.closePath();
        this.uiGraphics.fillPath();

        // P1 Health Bar Fill
        if (p1Data.ratio > 0) {
            this.uiGraphics.fillStyle(p1Data.fillColor);
            this.uiGraphics.beginPath();
            this.uiGraphics.moveTo(p1StartX, 50);
            this.uiGraphics.lineTo(p1StartX + (p1TopRight - p1StartX) * p1Data.ratio, 50);
            this.uiGraphics.lineTo(p1StartX + (p1TopRight - p1StartX) * p1Data.ratio - 20, 80);
            this.uiGraphics.lineTo(p1StartX, 80);
            this.uiGraphics.closePath();
            this.uiGraphics.fillPath();
        }

        // P2 Health Bar Background (Right)
        const p2StartX = width - 130;
        const p2TopLeft = width / 2 + 80;
        const p2BotLeft = width / 2 + 100;

        this.uiGraphics.fillStyle(p2Data.bgColor);
        this.uiGraphics.beginPath();
        this.uiGraphics.moveTo(p2StartX, 50);
        this.uiGraphics.lineTo(p2TopLeft, 50);
        this.uiGraphics.lineTo(p2BotLeft, 80);
        this.uiGraphics.lineTo(p2StartX, 80);
        this.uiGraphics.closePath();
        this.uiGraphics.fillPath();

        // P2 Health Bar Fill
        if (p2Data.ratio > 0) {
            this.uiGraphics.fillStyle(p2Data.fillColor);
            this.uiGraphics.beginPath();
            this.uiGraphics.moveTo(p2StartX, 50);
            this.uiGraphics.lineTo(p2StartX - (p2StartX - p2TopLeft) * p2Data.ratio, 50);
            this.uiGraphics.lineTo(p2StartX - (p2StartX - p2TopLeft) * p2Data.ratio + 20, 80);
            this.uiGraphics.lineTo(p2StartX, 80);
            this.uiGraphics.closePath();
            this.uiGraphics.fillPath();
        }

        // Portrait borders
        this.uiGraphics.lineStyle(4, 0xffd700); // Gold border
        this.uiGraphics.strokeRect(20, 20, 100, 100);
        this.uiGraphics.strokeRect(width - 120, 20, 100, 100);

        // Barras de Ultimate - logo abaixo das barras de vida (Y=90)
        this.uiGraphics.fillStyle(0x111111);
        this.uiGraphics.fillRect(130, 90, 250, 10);
        this.uiGraphics.fillStyle(0x00ffff);
        this.uiGraphics.fillRect(130, 90, 250 * (this.player.ultimateMeter / this.player.maxUltimate), 10);

        this.uiGraphics.fillStyle(0x111111);
        this.uiGraphics.fillRect(width - 380, 90, 250, 10);
        this.uiGraphics.fillStyle(0x00ffff);
        const p2UltRatio = this.enemy.ultimateMeter / this.enemy.maxUltimate;
        this.uiGraphics.fillRect(width - 380 + (250 - 250 * p2UltRatio), 90, 250 * p2UltRatio, 10);

        // Round Win Indicators P1 (Left side, below ultimate bar)
        // Ultimate bar is at Y=90, height=10. So we place rounds at Y=115
        for (let i = 0; i < 2; i++) {
            this.uiGraphics.lineStyle(2, 0xffffff);
            this.uiGraphics.strokeCircle(145 + i * 30, 115, 10);
            if (i < this.p1Wins) {
                this.uiGraphics.fillStyle(0xffaa00);
                this.uiGraphics.fillCircle(145 + i * 30, 115, 10);
            }
        }

        // Round Win Indicators P2 (Right side, below ultimate bar)
        for (let i = 0; i < 2; i++) {
            this.uiGraphics.lineStyle(2, 0xffffff);
            this.uiGraphics.strokeCircle(width - 145 - i * 30, 115, 10);
            if (i < this.p2Wins) {
                this.uiGraphics.fillStyle(0xffaa00);
                this.uiGraphics.fillCircle(width - 145 - i * 30, 115, 10);
            }
        }
    }

    update() {
        if (this.roundState === 'over') {
            this.player.update();
            this.enemy.update();
            return;
        }

        this.player.update();
        this.enemy.update();

        this.handlePlayerInput();
        this.enemy.aiUpdate(this.player);
        this.checkAttacks();
        
        this.checkRoundEnd();
    }

    private handlePlayerInput() {
        if (!this.cursors) return;

        if (this.cursors.left.isDown) {
            this.player.moveLeft();
        } else if (this.cursors.right.isDown) {
            this.player.moveRight();
        } else {
            this.player.stopMoving();
        }

        if (this.cursors.up.isDown) {
            this.player.jump();
        } else if (this.cursors.down.isDown && (this.player as any).isFlying) {
            this.player.setVelocityY((this.player as any).speed); // Fly down
        } else if (!(this.cursors.up.isDown) && (this.player as any).isFlying) {
            this.player.setVelocityY(0); // Hover if no vertical input
        }

        if (Phaser.Input.Keyboard.JustDown(this.attackKey)) {
            this.player.attack();
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.laserKey)) {
            this.player.laserVision();
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.flightKey)) {
            this.player.toggleFlight();
        }

        if (Phaser.Input.Keyboard.JustDown(this.ultimateKey)) {
            this.player.useUltimate();
            this.drawUI(); // redraw to empty the meter
        }
    }

    private checkAttacks() {
        // Player hitting Enemy
        if (this.player.currentState === 'attack' || this.player.currentState === 'laser') {
            for (const hitbox of this.player.getHitboxes()) {
                if (this.physics.overlap(hitbox, this.enemy)) {
                    if (this.enemy.currentState !== 'hit' && this.enemy.currentState !== 'dead') {
                        const kbX = (this.player.x < this.enemy.x) ? 500 : -500;
                        this.enemy.takeDamage(10, kbX, -300);
                        this.drawUI();
                    }
                }
            }
        }

        // Enemy hitting Player
        if (this.enemy.currentState === 'attack' || this.enemy.currentState === 'laser') {
            for (const hitbox of this.enemy.getHitboxes()) {
                if (this.physics.overlap(hitbox, this.player)) {
                    if (this.player.currentState !== 'hit' && this.player.currentState !== 'dead') {
                        const kbX = (this.enemy.x < this.player.x) ? 500 : -500;
                        
                        // Check if Butcher has his pipe equipped
                        const hasPipe = (this.enemy as any).hasPipe;
                        const damage = hasPipe ? 25 : 15; // 25 with pipe, 15 without
                        
                        this.player.takeDamage(damage, kbX, -300);
                        this.drawUI();
                    }
                }
            }
        }
    }

    private checkRoundEnd() {
        if (this.roundState === 'over') return;

        if (this.player.hp <= 0 || this.enemy.hp <= 0 || this.timeLeft <= 0) {
            this.roundState = 'over';
            let winnerText = '';

            if (this.player.hp <= 0 && this.enemy.hp > 0) {
                winnerText = 'BILLY BUTCHER VENCEU O ROUND!';
                this.p2Wins++;
            } else if (this.enemy.hp <= 0 && this.player.hp > 0) {
                winnerText = 'CAPITÃO PÁTRIA VENCEU O ROUND!';
                this.p1Wins++;
            } else {
                winnerText = 'EMPATE!';
            }

            this.drawUI(); // Update UI to show the latest win indicator

            const winTextObj = this.add.text(this.scale.width / 2, this.scale.height / 2, winnerText, {
                fontFamily: 'Impact',
                fontSize: '64px',
                color: '#ff0000',
                stroke: '#ffffff',
                strokeThickness: 8
            }).setOrigin(0.5);

            this.time.delayedCall(3000, () => {
                if (this.p1Wins >= 2 || this.p2Wins >= 2) {
                    // Match over
                    winTextObj.setText(this.p1Wins >= 2 ? 'CAPITÃO PÁTRIA VENCE A LUTA!' : 'BILLY BUTCHER VENCE A LUTA!');
                    
                    // Allow restart by pressing SPACE
                    this.add.text(this.scale.width / 2, this.scale.height / 2 + 80, 'Pressione ESPAÇO para jogar novamente', {
                        fontFamily: 'Arial',
                        fontSize: '24px',
                        color: '#ffffff'
                    }).setOrigin(0.5);

                    const restartKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
                    restartKey.once('down', () => {
                        this.scene.restart();
                    });
                } else {
                    // Next round
                    winTextObj.destroy();
                    this.resetRound();
                }
            });
        }
    }

    private resetRound() {
        this.player.hp = this.player.maxHp;
        this.enemy.hp = this.enemy.maxHp;
        this.player.ultimateMeter = 0;
        this.enemy.ultimateMeter = 0;
        this.player.currentState = 'idle';
        this.enemy.currentState = 'idle';
        this.enemy.resetToPhase1();
        this.player.clearTint();
        this.enemy.clearTint();
        this.player.setRotation(0);
        this.enemy.setRotation(0);
        this.player.setPosition(this.scale.width / 2 - 300, this.scale.height - 300);
        this.enemy.setPosition(this.scale.width / 2 + 300, this.scale.height - 300);
        this.player.setVelocity(0, 0);
        this.enemy.setVelocity(0, 0);
        this.enemy.setFlipX(true);
        this.player.setFlipX(false);
        this.timeLeft = 99;
        this.timerText.setText('99');
        this.roundState = 'fighting';
        this.drawUI();
    }
}
