import { MainMenuScene } from './scenes/MainMenuScene.js';
import { GamePlayScene } from './scenes/GamePlayScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 700,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scene: [MainMenuScene, GamePlayScene, GameOverScene]
};

const game = new Phaser.Game(config);
