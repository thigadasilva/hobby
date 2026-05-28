import { Fighter } from './Fighter';
import Phaser from 'phaser';

export class Homelander extends Fighter {
    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'hl_idle');
        this.speed = 400; // He's fast
        this.jumpPower = -800; // High jump/flight burst
        this.attackRange = 60; // Reduced reach to prevent hitting from too far
        this.maxHp = 300; // 3 bars of 100
        this.hp = 300;
    }

    protected updateAnimation() {
        if (this.currentState === 'laser') this.playAnim('hl_laserstart');
        else if (this.currentState === 'attack') this.playAnim('homelander_attack');
        else if (this.currentState === 'hit') this.playAnim('homelander_hit');
        else if (this.currentState === 'dead') this.playAnim('homelander_knocked');
        else if (this.isFlying) this.playAnim('homelander_jump');
        else if (this.currentState === 'jump') this.playAnim('homelander_jump');
        else if (this.currentState === 'walk') this.playAnim('homelander_walk');
        else if (this.currentState === 'idle') this.playAnim('homelander_idle');
    }
    
    public attack() {
        if (!this.canMove()) return;
        super.attack();
        // Regular melee punch with standard hitbox
    }

    public laserVision() {
        if (!this.canMove()) return;
        this.currentState = 'laser';
        this.setVelocityX(0); // Stop moving while attacking
        
        // Custom juice for Homelander's laser
        const laser = this.scene.add.sprite(
            this.x + (this.isFacingRight ? 50 : -50), 
            this.y - 20, 
            'laser'
        );
        laser.setOrigin(this.isFacingRight ? 0 : 1, 0.5);
        this.scene.physics.add.existing(laser);
        (laser.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        
        // Move the laser out very fast
        const laserSpeed = this.isFacingRight ? 1200 : -1200;
        (laser.body as Phaser.Physics.Arcade.Body).setVelocityX(laserSpeed);
        
        // We use an invisible rectangle for the actual laser hitbox that moves with it
        const laserHitbox = this.scene.add.rectangle(laser.x, laser.y, 80, 40, 0xff0000, 0);
        laserHitbox.setOrigin(laser.originX, laser.originY);
        this.scene.physics.add.existing(laserHitbox);
        (laserHitbox.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        (laserHitbox.body as Phaser.Physics.Arcade.Body).setVelocityX(laserSpeed);
        
        this.activeHitboxes.push(laserHitbox);

        this.scene.time.delayedCall(300, () => {
            laser.destroy();
            laserHitbox.destroy();
            this.activeHitboxes = this.activeHitboxes.filter(h => h !== laserHitbox);
            if (this.currentState === 'laser') this.currentState = 'idle';
        });
    }

    private isFlying: boolean = false;

    public toggleFlight() {
        if (!this.canMove() && this.currentState !== 'jump') return;
        
        this.isFlying = !this.isFlying;
        const body = this.body as Phaser.Physics.Arcade.Body;
        
        if (this.isFlying) {
            body.setAllowGravity(false);
            this.setVelocityY(-100); // Hover up slightly
            this.playAnim('homelander_jump'); // flight anim
        } else {
            body.setAllowGravity(true);
        }
    }

    // Override move for flight
    public jump() {
        if (this.isFlying) {
            this.setVelocityY(-this.speed);
        } else {
            super.jump();
        }
    }

    public update() {
        super.update();
        if (this.isFlying) {
            // Apply a slight bobbing effect or allow 8-way movement if needed
            // For now, if we are flying, moving down is needed
            // In BattleScene we handle input, so we just need gravity off
        }
    }

    public useUltimate() {
        if (this.ultimateMeter >= this.maxUltimate && this.canMove()) {
            super.useUltimate();
            
            // Homelander's Ultimate: flies into the sky and fires giant laser beams
            this.setVelocityY(-1500); // Fly up fast
            
            this.scene.time.delayedCall(500, () => {
                this.setVelocity(0, 0); // Hover in sky
                (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
                
                // Fire massive laser down
                const giantLaser = this.scene.add.rectangle(this.x, this.y + 350, 200, 700, 0xff0000);
                this.scene.physics.add.existing(giantLaser);
                (giantLaser.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
                
                // Camera shake
                this.scene.cameras.main.shake(1000, 0.05);

                // Assuming enemy is the other fighter (would need a better way to target all in a real match)
                // For now, this is just visual juice and basic hitbox
                // The actual damage calculation would ideally be in BattleScene or use overlap,
                // but we can just use a large rectangle for the blast.

                this.scene.time.delayedCall(1000, () => {
                    giantLaser.destroy();
                    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
                });
            });
        }
    }
}
