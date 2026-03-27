export class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#16213e');
        const w = this.scale.width;
        const h = this.scale.height;
        const data = this.scene.settings.data || {};
        const finalScore = data.score || 0;

        // Background particles
        this.bgParticles = [];
        const colors = [0xe94560, 0x0f7dff, 0x00c853, 0xffd600, 0xaa00ff, 0xff6d00];
        for (let i = 0; i < 30; i++) {
            const size = Phaser.Math.Between(3, 10);
            const color = Phaser.Utils.Array.GetRandom(colors);
            const p = this.add.circle(
                Phaser.Math.Between(0, w),
                Phaser.Math.Between(0, h),
                size, color, 0.25
            );
            p.speedY = Phaser.Math.FloatBetween(-0.5, -1.5);
            p.speedX = Phaser.Math.FloatBetween(-0.3, 0.3);
            this.bgParticles.push(p);
        }

        // Game Over title
        this.add.text(w / 2, h * 0.2, 'Game Over!', {
            fontSize: '52px',
            fill: '#e94560',
            fontFamily: 'Arial',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Score display
        this.add.text(w / 2, h * 0.36, 'Final Score', {
            fontSize: '22px',
            fill: '#aaaaaa',
            fontFamily: 'Arial'
        }).setOrigin(0.5);

        const scoreDisplay = this.add.text(w / 2, h * 0.46, '0', {
            fontSize: '64px',
            fill: '#ffd600',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Animate score counting up
        this.tweens.addCounter({
            from: 0,
            to: finalScore,
            duration: 1500,
            ease: 'Quad.easeOut',
            onUpdate: (tween) => {
                scoreDisplay.setText(Math.floor(tween.getValue()).toString());
            }
        });

        // Rating
        let rating = '⭐';
        if (finalScore >= 500) rating = '⭐⭐';
        if (finalScore >= 1000) rating = '⭐⭐⭐';
        if (finalScore >= 2000) rating = '⭐⭐⭐⭐';
        if (finalScore >= 3500) rating = '⭐⭐⭐⭐⭐';

        this.add.text(w / 2, h * 0.58, rating, {
            fontSize: '36px'
        }).setOrigin(0.5);

        // Play Again button
        const btnContainer = this.add.container(w / 2, h * 0.74);
        const btnBg = this.add.rectangle(0, 0, 240, 56, 0xe94560, 1)
            .setStrokeStyle(2, 0xffffff)
            .setInteractive({ useHandCursor: true });
        const btnText = this.add.text(0, 0, 'Play Again', {
            fontSize: '24px', fill: '#ffffff', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);
        btnContainer.add([btnBg, btnText]);

        btnBg.on('pointerover', () => btnBg.setFillStyle(0xff6b8a));
        btnBg.on('pointerout', () => btnBg.setFillStyle(0xe94560));
        btnBg.on('pointerdown', () => {
            this.scene.start('GamePlayScene');
        });

        // Menu button
        const menuContainer = this.add.container(w / 2, h * 0.86);
        const menuBg = this.add.rectangle(0, 0, 240, 56, 0x533483, 1)
            .setStrokeStyle(2, 0xffffff)
            .setInteractive({ useHandCursor: true });
        const menuText = this.add.text(0, 0, 'Main Menu', {
            fontSize: '24px', fill: '#ffffff', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5);
        menuContainer.add([menuBg, menuText]);

        menuBg.on('pointerover', () => menuBg.setFillStyle(0x7c3aed));
        menuBg.on('pointerout', () => menuBg.setFillStyle(0x533483));
        menuBg.on('pointerdown', () => {
            this.scene.start('MainMenuScene');
        });
    }

    update() {
        const w = this.scale.width;
        const h = this.scale.height;
        for (const p of this.bgParticles) {
            p.y += p.speedY;
            p.x += p.speedX;
            if (p.y < -20) { p.y = h + 20; p.x = Phaser.Math.Between(0, w); }
            if (p.x < -20) p.x = w + 20;
            if (p.x > w + 20) p.x = -20;
        }
    }
}
