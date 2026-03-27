export class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    preload() {
        this.load.on('loaderror', (file) => {
            const ctx = document.createElement('canvas').getContext('2d');
            ctx.canvas.width = 64; ctx.canvas.height = 64;
            ctx.fillStyle = '#ff4444'; ctx.fillRect(0,0,64,64);
            ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.fillText(file.key.slice(0,6), 4, 36);
            this.textures.addBase64(file.key, ctx.canvas.toDataURL());
        });
        this.load.image('logo', 'assets/images/logo.png');
    }

    create() {
        const w = this.scale.width;
        const h = this.scale.height;

        this.cameras.main.setBackgroundColor('#1a1a2e');

        // Animated background particles
        this.bgParticles = [];
        const colors = [0xe94560, 0x0f7dff, 0x00c853, 0xffd600, 0xaa00ff, 0xff6d00];
        for (let i = 0; i < 40; i++) {
            const size = Phaser.Math.Between(4, 12);
            const color = Phaser.Utils.Array.GetRandom(colors);
            const particle = this.add.rectangle(
                Phaser.Math.Between(0, w),
                Phaser.Math.Between(0, h),
                size, size, color, 0.3
            );
            particle.speedY = Phaser.Math.FloatBetween(0.3, 1.2);
            particle.speedX = Phaser.Math.FloatBetween(-0.3, 0.3);
            this.bgParticles.push(particle);
        }

        // Logo
        this.logo = this.add.image(w / 2, h * 0.22, 'logo').setOrigin(0.5);
        // If logo fails, show text fallback
        if (!this.textures.exists('logo') || this.logo.width <= 2) {
            this.logo.setVisible(false);
        }

        // Title text (always show as backup / complement)
        this.titleText = this.add.text(w / 2, h * 0.22, 'Color Burst Match', {
            fontSize: '42px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            fontStyle: 'bold',
            stroke: '#e94560',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(w / 2, h * 0.32, 'Match 3 or more to burst!', {
            fontSize: '18px',
            fill: '#aaaaaa',
            fontFamily: 'Arial'
        }).setOrigin(0.5);

        // Start button (code driven)
        this.createButton(w / 2, h * 0.50, 'Start Game', 0xe94560, () => {
            this.scene.start('GamePlayScene');
        });

        // Instructions button
        this.showingInstructions = false;
        this.createButton(w / 2, h * 0.62, 'Instructions', 0x533483, () => {
            this.toggleInstructions(w, h);
        });

        // Instructions panel (hidden initially)
        this.instructionsPanel = this.add.container(w / 2, h * 0.82);
        this.instructionsPanel.setVisible(false);

        const panelBg = this.add.rectangle(0, 0, 500, 140, 0x16213e, 0.95)
            .setStrokeStyle(2, 0x533483);
        const instrText = this.add.text(0, 0,
            'Click a block, then click an adjacent block to swap.\nMatch 3+ same-colored blocks to clear them.\nChain combos for bonus points!\nYou have 30 moves — score as high as you can!',
            { fontSize: '15px', fill: '#cccccc', fontFamily: 'Arial', align: 'center', lineSpacing: 6 }
        ).setOrigin(0.5);

        this.instructionsPanel.add([panelBg, instrText]);
    }

    createButton(x, y, label, color, callback) {
        const btn = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, 220, 54, color, 1).setStrokeStyle(2, 0xffffff);
        bg.setInteractive({ useHandCursor: true });
        const txt = this.add.text(0, 0, label, {
            fontSize: '22px', fill: '#ffffff', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);
        btn.add([bg, txt]);

        bg.on('pointerover', () => {
            bg.setScale(1.05);
            bg.setFillStyle(Phaser.Display.Color.ValueToColor(color).lighten(30).color);
        });
        bg.on('pointerout', () => {
            bg.setScale(1.0);
            bg.setFillStyle(color);
        });
        bg.on('pointerdown', () => {
            this.tweens.add({ targets: btn, scaleX: 0.95, scaleY: 0.95, duration: 60, yoyo: true });
            callback();
        });

        return btn;
    }

    toggleInstructions(w, h) {
        this.showingInstructions = !this.showingInstructions;
        this.instructionsPanel.setVisible(this.showingInstructions);
    }

    update() {
        const w = this.scale.width;
        const h = this.scale.height;
        for (const p of this.bgParticles) {
            p.y += p.speedY;
            p.x += p.speedX;
            if (p.y > h + 20) { p.y = -20; p.x = Phaser.Math.Between(0, w); }
            if (p.x < -20) p.x = w + 20;
            if (p.x > w + 20) p.x = -20;
        }
    }
}
