import Phaser from 'phaser';

// Import Homelander individual sprites
import hlIdle from '../assets/homelander/idle.png';
import hlWalk1 from '../assets/homelander/walk.png';
import hlWalk2 from '../assets/homelander/walk2.png';
import hlJump from '../assets/homelander/jump.png';
import hlPunch from '../assets/homelander/punch.png';
import hlLaserStart from '../assets/homelander/laserstart.png';
import hlPortrait from '../assets/homelander/homelander.jpeg';
import butcherPortrait from '../assets/butcher/butcher.png';

// Import Butcher individual sprites
import butcherIdle from '../assets/butcher/idle.png';
import butcherWalk from '../assets/butcher/walk.png';
import butcherWalk2 from '../assets/butcher/walk2.png';
import butcherWalk3 from '../assets/butcher/walk3.png';
import butcherWalk4 from '../assets/butcher/walk4.png';
import butcherJump from '../assets/butcher/jump.png';
import butcherFall from '../assets/butcher/fall.png';
import butcherPunch from '../assets/butcher/punch.png';
import butcherPipe from '../assets/butcher/pipe.png';
import butcherPipeAttack from '../assets/butcher/pipe-atack.png';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Load individual Homelander frames
        this.load.image('hl_idle', hlIdle);
        this.load.image('hl_walk1', hlWalk1);
        this.load.image('hl_walk2', hlWalk2);
        this.load.image('hl_jump', hlJump);
        this.load.image('hl_punch', hlPunch);
        this.load.image('hl_laserstart', hlLaserStart);
        this.load.image('hl_portrait', hlPortrait);
        this.load.image('butcher_portrait', butcherPortrait);
        
        // Load individual Butcher frames
        this.load.image('b_idle', butcherIdle);
        this.load.image('b_walk', butcherWalk);
        this.load.image('b_walk2', butcherWalk2);
        this.load.image('b_walk3', butcherWalk3);
        this.load.image('b_walk4', butcherWalk4);
        this.load.image('b_jump', butcherJump);
        this.load.image('b_fall', butcherFall);
        this.load.image('b_punch', butcherPunch);
        this.load.image('b_pipe', butcherPipe);
        this.load.image('b_pipe_attack', butcherPipeAttack);

        // We will generate some placeholder graphics here since we don't have assets yet for others.
        const graphics = this.make.graphics();

        // Create a generic particle (for blood/sparks)
        graphics.fillStyle(0xffffff);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('particle', 8, 8);
        graphics.clear();

        // Create a laser beam texture
        graphics.fillStyle(0xff0000);
        graphics.fillRect(0, 0, 100, 10);
        graphics.generateTexture('laser', 100, 10);
        graphics.clear();
        
        // Create an energy blast texture
        graphics.fillStyle(0x00ffff);
        graphics.fillCircle(20, 20, 20);
        graphics.generateTexture('energy_blast', 40, 40);
        graphics.clear();
    }

    create() {
        // Define Homelander Animations using individual image keys
        
        this.anims.create({
            key: 'homelander_idle',
            frames: [{ key: 'hl_idle' }],
            frameRate: 8,
            repeat: -1
        });
        
        this.anims.create({
            key: 'homelander_walk',
            frames: [
                { key: 'hl_walk1' },
                { key: 'hl_walk2' }
            ],
            frameRate: 10,
            repeat: -1
        });
        
        this.anims.create({
            key: 'homelander_jump',
            frames: [{ key: 'hl_jump' }],
            frameRate: 10,
        });
        
        this.anims.create({
            key: 'homelander_attack',
            frames: [{ key: 'hl_punch' }], // Using punch for attack
            frameRate: 12,
        });
        
        this.anims.create({
            key: 'hl_laserstart',
            frames: [{ key: 'hl_laserstart' }],
            frameRate: 12,
        });
        
        this.anims.create({
            key: 'homelander_hit',
            frames: [{ key: 'hl_idle' }], // Fallback to idle if hit sprite is missing
            frameRate: 10,
        });
        
        this.anims.create({
            key: 'homelander_knocked',
            frames: [{ key: 'hl_idle' }], // Fallback
            frameRate: 10,
        });

        // Define Butcher Animations
        this.anims.create({
            key: 'butcher_idle',
            frames: [{ key: 'b_idle' }],
            frameRate: 8,
            repeat: -1
        });
        
        this.anims.create({
            key: 'butcher_walk',
            frames: [
                { key: 'b_walk' },
                { key: 'b_walk2' },
                { key: 'b_walk3' },
                { key: 'b_walk4' }
            ],
            frameRate: 10,
            repeat: -1
        });
        
        this.anims.create({
            key: 'butcher_jump',
            frames: [{ key: 'b_jump' }],
            frameRate: 10,
        });
        
        this.anims.create({
            key: 'butcher_fall',
            frames: [{ key: 'b_fall' }],
            frameRate: 10,
        });
        
        this.anims.create({
            key: 'butcher_attack',
            frames: [{ key: 'b_punch' }],
            frameRate: 12,
        });
        
        this.anims.create({
            key: 'butcher_pipe_idle',
            frames: [{ key: 'b_pipe' }],
            frameRate: 8,
            repeat: -1
        });
        
        this.anims.create({
            key: 'butcher_pipe_attack',
            frames: [{ key: 'b_pipe_attack' }],
            frameRate: 12,
        });

        // Go straight to menu once loading is done
        this.scene.start('MenuScene');
    }
}
