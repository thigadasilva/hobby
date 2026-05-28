import { Fighter } from './Fighter';
import Phaser from 'phaser';

export class BillyButcher extends Fighter {
    public hasPipe: boolean = false;
    private phase2Triggered: boolean = false;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'b_idle');
        this.speed = 350;
        this.jumpPower = -700;
        this.maxHp = 450; // 3 bars of 150 (boss advantage)
        this.hp = 450;
        this.setScale(2.0);
        this.attackRange = 60; // Reduced to prevent hitting from too far
    }

    public resetToPhase1() {
        this.hasPipe = false;
        this.phase2Triggered = false;
        this.attackRange = 60;
    }

    protected updateAnimation() {
        if (this.currentState === 'attack') {
            this.playAnim(this.hasPipe ? 'butcher_pipe_attack' : 'butcher_attack');
        } else if (this.currentState === 'hit' || this.currentState === 'dead') {
            this.playAnim(this.hasPipe ? 'butcher_pipe_idle' : 'butcher_idle');
        } else if (this.currentState === 'jump') {
            // Se estiver caindo (velocity.y > 0), toca a animação de queda
            this.playAnim(this.body && this.body.velocity.y > 0 ? 'butcher_fall' : 'butcher_jump');
        } else if (this.currentState === 'walk') {
            this.playAnim('butcher_walk'); // Não temos pipe_walk, usamos a caminhada normal
        } else if (this.currentState === 'idle') {
            this.playAnim(this.hasPipe ? 'butcher_pipe_idle' : 'butcher_idle');
        }
    }

    public aiUpdate(player: Fighter) {
        if (!this.canMove()) return;

        // Fase 2: Pegar o pé de cabra quando a vida cai para 50%
        if (this.hp <= this.maxHp / 2 && !this.hasPipe && !this.phase2Triggered) {
            this.equipPipe();
            return; // Interrompe qualquer outra ação neste frame
        }

        const distanceX = player.x - this.x;
        const distanceY = player.y - this.y;

        // Move towards target
        // Corpos físicos estão muito grandes, então ele precisa parar de andar antes (distância 160)
        if (Math.abs(distanceX) > 160) { 
            if (distanceX > 0) {
                this.moveRight();
            } else {
                this.moveLeft();
            }
        } else {
            this.stopMoving();
            
            // Vira para o jogador
            if (distanceX > 0) {
                this.setFlipX(false);
                this.isFacingRight = true;
            } else {
                this.setFlipX(true);
                this.isFacingRight = false;
            }

            // Ataca
            if (Phaser.Math.Between(0, 100) > 80) { 
                this.attack();
            }
        }

        // Jump se o alvo estiver alto
        if ((distanceY < -50 || Phaser.Math.Between(0, 1000) > 990) && this.body!.touching.down) {
            this.jump();
        }
    }

    public equipPipe() {
        // IMPORTANTE: marcar como true IMEDIATAMENTE para o aiUpdate não chamar
        // este método de novo nos próximos frames antes do delayedCall disparar
        this.phase2Triggered = true;
        this.hasPipe = true;
        this.attackRange = 90; // O pé de cabra tem um alcance maior, mas não exagerado
        
        // Pausa breve para "equipar" — bloqueia o estado por 600ms
        this.currentState = 'attack';
        this.scene.time.delayedCall(600, () => {
            if (this.currentState === 'attack') this.currentState = 'idle';
        });
        
        // Efeito de tela tremendo para indicar a Fase 2
        this.scene.cameras.main.shake(200, 0.02);
    }

    public attack() {
        if (!this.canMove()) return;
        super.attack();
        
        // Agora que temos animações reais de ataque, não precisamos mais da investida
        this.scene.time.delayedCall(50, () => {
            // A faísca amarela original para dar um "impacto"
            const spark = this.scene.add.sprite(
                this.x + (this.isFacingRight ? this.attackRange - 20 : -this.attackRange + 20), 
                this.y, 
                'particle'
            );
            spark.setScale(5);
            spark.setTint(0xffff00);
            
            this.scene.time.delayedCall(150, () => {
                if (spark) spark.destroy();
            });
        });
    }
}
