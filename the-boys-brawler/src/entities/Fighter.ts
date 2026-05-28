import Phaser from 'phaser';

export type FighterState = 'idle' | 'walk' | 'jump' | 'attack' | 'laser' | 'hit' | 'ragdoll' | 'dead';

export class Fighter extends Phaser.Physics.Arcade.Sprite {
    public hp: number;
    public maxHp: number;
    public ultimateMeter: number = 0;
    public maxUltimate: number = 100;
    public currentState: FighterState = 'idle';
    protected speed: number = 300;
    protected jumpPower: number = -700;
    
    // Hitbox for basic attacks
    protected attackHitbox!: Phaser.GameObjects.Rectangle;
    public activeHitboxes: Phaser.GameObjects.GameObject[] = [];
    protected isFacingRight: boolean = true;

    public attackRange: number = 60;

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.setCollideWorldBounds(true);
        this.setBounce(0.2);
        
        this.hp = 100;
        this.maxHp = 100;
        this.ultimateMeter = 0;

        this.setupHitbox();
    }

    protected playAnim(animKey: string, ignoreIfPlaying: boolean = true) {
        if (!this.anims.isPlaying || this.anims.currentAnim?.key !== animKey || !ignoreIfPlaying) {
            this.play(animKey, ignoreIfPlaying);
        }
    }

    protected setupHitbox() {
        this.attackHitbox = this.scene.add.rectangle(this.x, this.y, 60, 60, 0xff0000, 0); // invisible by default, made bigger
        this.scene.physics.add.existing(this.attackHitbox);
        (this.attackHitbox.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }

    update() {
        // Sync hitbox position
        const offset = this.isFacingRight ? this.attackRange : -this.attackRange;
        this.attackHitbox.setPosition(this.x + offset, this.y);
        
        this.updateAnimation();
    }

    protected updateAnimation() {
        // To be overridden by subclasses with specific animation keys
        // Example: this.playAnim(`${this.texture.key}_${this.currentState}`);
    }

    public moveLeft() {
        if (this.canMove()) {
            this.setVelocityX(-this.speed);
            this.setFlipX(true);
            this.isFacingRight = false;
            if (this.body!.touching.down) this.currentState = 'walk';
        }
    }

    public moveRight() {
        if (this.canMove()) {
            this.setVelocityX(this.speed);
            this.setFlipX(false);
            this.isFacingRight = true;
            if (this.body!.touching.down) this.currentState = 'walk';
        }
    }

    public stopMoving() {
        if (this.canMove()) {
            this.setVelocityX(0);
            if (this.body!.touching.down) this.currentState = 'idle';
        }
    }

    public jump() {
        if (this.canMove() && this.body!.touching.down) {
            this.setVelocityY(this.jumpPower);
            this.currentState = 'jump';
        }
    }

    public attack() {
        if (!this.canMove()) return;
        this.currentState = 'attack';
        this.setVelocityX(0); // Stop moving while attacking
        
        // Show hitbox briefly (for debug/juice)
        // this.attackHitbox.setFillStyle(0xffffff, 0.5);
        this.activeHitboxes.push(this.attackHitbox);
        
        this.scene.time.delayedCall(200, () => {
            // this.attackHitbox.setFillStyle(0xff0000, 0);
            this.activeHitboxes = this.activeHitboxes.filter(h => h !== this.attackHitbox);
            if (this.currentState === 'attack') this.currentState = 'idle';
        });
    }

    public useUltimate() {
        if (this.ultimateMeter >= this.maxUltimate && this.canMove()) {
            this.ultimateMeter = 0;
            this.currentState = 'attack';
            
            // Dramatic pause
            this.scene.cameras.main.zoomTo(1.2, 500, 'Sine.easeInOut');
            this.scene.time.delayedCall(1500, () => {
                this.scene.cameras.main.zoomTo(1, 500, 'Sine.easeInOut');
                this.currentState = 'idle';
            });
        }
    }

    public takeDamage(amount: number, knockbackX: number, knockbackY: number) {
        if (this.currentState === 'dead') return;
        
        this.hp -= amount;
        this.currentState = 'hit';
        
        // Knockback
        this.setVelocity(knockbackX, knockbackY);
        
        // Flash red
        this.setTint(0xff0000);
        
        // Screen shake (Juice)
        this.scene.cameras.main.shake(100, 0.01);
        
        // Hit text (Juice)
        const hitTexts = ["BAM!", "POW!", "WHAM!", "SPLAT!"];
        const textStr = hitTexts[Phaser.Math.Between(0, hitTexts.length - 1)];
        const hitText = this.scene.add.text(this.x, this.y - 50, textStr, {
            fontFamily: 'Impact',
            fontSize: '32px',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: hitText,
            y: hitText.y - 50,
            alpha: 0,
            duration: 800,
            onComplete: () => hitText.destroy()
        });

        // Spawn Blood Particles
        this.spawnBlood();

        this.scene.time.delayedCall(150, () => {
            this.clearTint();
            if (this.hp <= 0) {
                this.die();
            } else {
                // Recover from hit stun
                this.currentState = 'idle';
                // Gain ultimate charge on being hit
                this.ultimateMeter = Math.min(this.maxUltimate, this.ultimateMeter + 10);
            }
        });
    }

    protected spawnBlood() {
        const particles = this.scene.add.particles(this.x, this.y, 'particle', {
            speed: { min: 100, max: 400 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 600,
            gravityY: 800,
            tint: 0xff0000,
            quantity: 10
        });
        
        // Destroy emitter after particles die
        this.scene.time.delayedCall(600, () => particles.destroy());
    }

    protected die() {
        this.currentState = 'dead';
        this.setTint(0x555555);
        this.setRotation(Math.PI / 2); // Fall over
        this.setVelocityX(0);
        this.scene.cameras.main.shake(300, 0.03); // Massive shake on death
    }

    protected canMove(): boolean {
        return this.currentState !== 'hit' && this.currentState !== 'ragdoll' && this.currentState !== 'dead' && this.currentState !== 'attack' && this.currentState !== 'laser';
    }
    
    public getHitboxes() {
        return this.activeHitboxes;
    }
}
