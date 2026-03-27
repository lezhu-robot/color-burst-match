import {
    BOARD_COLS, BOARD_ROWS, CELL_SIZE, BOARD_OFFSET_X, BOARD_OFFSET_Y,
    SWAP_SPEED, FALL_SPEED, MATCH_MIN, SCORE_PER_BLOCK, COMBO_MULTIPLIER,
    MOVE_LIMIT, BLOCK_COLORS
} from '../GameConfig.js';

export class GamePlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GamePlayScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0f3460');
        const w = this.scale.width;
        const h = this.scale.height;

        this.score = 0;
        this.movesLeft = MOVE_LIMIT;
        this.comboCount = 0;
        this.selectedBlock = null;
        this.isProcessing = false;
        this.grid = [];  // grid[row][col]
        this.blockSprites = []; // parallel to grid

        // Draw background grid (code driven)
        this.drawBoardBackground();

        // Initialize board
        this.initBoard();

        // Ensure no initial matches
        this.resolveInitialMatches();

        // Render blocks
        this.renderBoard();

        // UI
        this.scoreText = this.add.text(16, 12, 'Score: 0', {
            fontSize: '22px', fill: '#ffffff', fontFamily: 'Arial', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.movesText = this.add.text(w - 16, 12, 'Moves: ' + this.movesLeft, {
            fontSize: '22px', fill: '#ffffff', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

        this.comboText = this.add.text(w / 2, 50, '', {
            fontSize: '28px', fill: '#ffd600', fontFamily: 'Arial', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(100).setAlpha(0);

        // Selection highlight
        this.selectionHighlight = this.add.rectangle(0, 0, CELL_SIZE + 4, CELL_SIZE + 4)
            .setStrokeStyle(3, 0xffffff)
            .setFillStyle(0xffffff, 0.15)
            .setDepth(50)
            .setVisible(false);
    }

    drawBoardBackground() {
        const gfx = this.add.graphics();
        // Board shadow
        gfx.fillStyle(0x000000, 0.3);
        gfx.fillRoundedRect(
            BOARD_OFFSET_X - 6, BOARD_OFFSET_Y - 6,
            BOARD_COLS * CELL_SIZE + 12, BOARD_ROWS * CELL_SIZE + 12, 8
        );
        // Board background
        gfx.fillStyle(0x16213e, 0.9);
        gfx.fillRoundedRect(
            BOARD_OFFSET_X - 2, BOARD_OFFSET_Y - 2,
            BOARD_COLS * CELL_SIZE + 4, BOARD_ROWS * CELL_SIZE + 4, 6
        );
        // Grid lines
        gfx.lineStyle(1, 0x1a3a6e, 0.5);
        for (let r = 0; r <= BOARD_ROWS; r++) {
            gfx.lineBetween(
                BOARD_OFFSET_X, BOARD_OFFSET_Y + r * CELL_SIZE,
                BOARD_OFFSET_X + BOARD_COLS * CELL_SIZE, BOARD_OFFSET_Y + r * CELL_SIZE
            );
        }
        for (let c = 0; c <= BOARD_COLS; c++) {
            gfx.lineBetween(
                BOARD_OFFSET_X + c * CELL_SIZE, BOARD_OFFSET_Y,
                BOARD_OFFSET_X + c * CELL_SIZE, BOARD_OFFSET_Y + BOARD_ROWS * CELL_SIZE
            );
        }
    }

    initBoard() {
        this.grid = [];
        for (let r = 0; r < BOARD_ROWS; r++) {
            this.grid[r] = [];
            for (let c = 0; c < BOARD_COLS; c++) {
                this.grid[r][c] = this.randomColorIndex();
            }
        }
    }

    randomColorIndex() {
        return Phaser.Math.Between(0, BLOCK_COLORS.length - 1);
    }

    resolveInitialMatches() {
        let hasMatch = true;
        let iterations = 0;
        while (hasMatch && iterations < 200) {
            hasMatch = false;
            iterations++;
            for (let r = 0; r < BOARD_ROWS; r++) {
                for (let c = 0; c < BOARD_COLS; c++) {
                    // Check horizontal
                    if (c >= 2 && this.grid[r][c] === this.grid[r][c-1] && this.grid[r][c] === this.grid[r][c-2]) {
                        this.grid[r][c] = this.randomColorIndex();
                        hasMatch = true;
                    }
                    // Check vertical
                    if (r >= 2 && this.grid[r][c] === this.grid[r-1][c] && this.grid[r][c] === this.grid[r-2][c]) {
                        this.grid[r][c] = this.randomColorIndex();
                        hasMatch = true;
                    }
                }
            }
        }
    }

    renderBoard() {
        // Destroy old sprites
        if (this.blockSprites.length > 0) {
            for (let r = 0; r < BOARD_ROWS; r++) {
                for (let c = 0; c < BOARD_COLS; c++) {
                    if (this.blockSprites[r] && this.blockSprites[r][c]) {
                        this.blockSprites[r][c].destroy();
                    }
                }
            }
        }

        this.blockSprites = [];
        for (let r = 0; r < BOARD_ROWS; r++) {
            this.blockSprites[r] = [];
            for (let c = 0; c < BOARD_COLS; c++) {
                if (this.grid[r][c] === -1) {
                    this.blockSprites[r][c] = null;
                    continue;
                }
                const sprite = this.createBlockSprite(r, c, this.grid[r][c]);
                this.blockSprites[r][c] = sprite;
            }
        }
    }

    createBlockSprite(row, col, colorIndex) {
        const x = BOARD_OFFSET_X + col * CELL_SIZE + CELL_SIZE / 2;
        const y = BOARD_OFFSET_Y + row * CELL_SIZE + CELL_SIZE / 2;
        const colorData = BLOCK_COLORS[colorIndex];

        const container = this.add.container(x, y);

        // Block body with gradient-like effect
        const size = CELL_SIZE - 6;
        const body = this.add.rectangle(0, 0, size, size, colorData.hex, 1);
        body.setStrokeStyle(1, 0xffffff, 0.3);

        // Inner highlight for depth
        const highlight = this.add.rectangle(-size * 0.15, -size * 0.15, size * 0.5, size * 0.5, 0xffffff, 0.15);

        // Small inner shadow
        const shadow = this.add.rectangle(size * 0.1, size * 0.1, size * 0.6, size * 0.6, 0x000000, 0.1);

        container.add([shadow, body, highlight]);
        container.setSize(CELL_SIZE, CELL_SIZE);
        container.setInteractive();
        container.setDepth(10);

        container.gridRow = row;
        container.gridCol = col;
        container.colorIndex = colorIndex;

        container.on('pointerdown', () => this.onBlockClicked(container));
        container.on('pointerover', () => {
            if (!this.isProcessing) {
                this.tweens.add({ targets: container, scaleX: 1.08, scaleY: 1.08, duration: 80 });
            }
        });
        container.on('pointerout', () => {
            if (!this.isProcessing) {
                this.tweens.add({ targets: container, scaleX: 1.0, scaleY: 1.0, duration: 80 });
            }
        });

        return container;
    }

    getBlockPos(row, col) {
        return {
            x: BOARD_OFFSET_X + col * CELL_SIZE + CELL_SIZE / 2,
            y: BOARD_OFFSET_Y + row * CELL_SIZE + CELL_SIZE / 2
        };
    }

    onBlockClicked(block) {
        if (this.isProcessing) return;

        if (!this.selectedBlock) {
            // First selection
            this.selectedBlock = block;
            const pos = this.getBlockPos(block.gridRow, block.gridCol);
            this.selectionHighlight.setPosition(pos.x, pos.y).setVisible(true);
            this.tweens.add({
                targets: this.selectionHighlight,
                alpha: { from: 1, to: 0.5 },
                duration: 400,
                yoyo: true,
                repeat: -1
            });
        } else if (this.selectedBlock === block) {
            // Deselect
            this.deselectBlock();
        } else {
            // Check adjacency
            const dr = Math.abs(block.gridRow - this.selectedBlock.gridRow);
            const dc = Math.abs(block.gridCol - this.selectedBlock.gridCol);
            if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
                // Adjacent — attempt swap
                this.attemptSwap(this.selectedBlock, block);
            } else {
                // Not adjacent — reselect
                this.deselectBlock();
                this.selectedBlock = block;
                const pos = this.getBlockPos(block.gridRow, block.gridCol);
                this.selectionHighlight.setPosition(pos.x, pos.y).setVisible(true);
                this.tweens.add({
                    targets: this.selectionHighlight,
                    alpha: { from: 1, to: 0.5 },
                    duration: 400,
                    yoyo: true,
                    repeat: -1
                });
            }
        }
    }

    deselectBlock() {
        this.selectedBlock = null;
        this.selectionHighlight.setVisible(false);
        this.tweens.killTweensOf(this.selectionHighlight);
        this.selectionHighlight.setAlpha(1);
    }

    attemptSwap(blockA, blockB) {
        this.isProcessing = true;
        this.deselectBlock();

        const rowA = blockA.gridRow, colA = blockA.gridCol;
        const rowB = blockB.gridRow, colB = blockB.gridCol;

        // Swap in grid
        this.swapInGrid(rowA, colA, rowB, colB);

        // Animate swap
        const posA = this.getBlockPos(rowA, colA);
        const posB = this.getBlockPos(rowB, colB);

        this.tweens.add({
            targets: blockA,
            x: posB.x, y: posB.y,
            duration: SWAP_SPEED,
            ease: 'Quad.easeInOut'
        });
        this.tweens.add({
            targets: blockB,
            x: posA.x, y: posA.y,
            duration: SWAP_SPEED,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                // Update sprite references
                blockA.gridRow = rowB;
                blockA.gridCol = colB;
                blockB.gridRow = rowA;
                blockB.gridCol = colA;
                this.blockSprites[rowB][colB] = blockA;
                this.blockSprites[rowA][colA] = blockB;

                // Check for matches
                const matches = this.findAllMatches();
                if (matches.length > 0) {
                    this.movesLeft--;
                    this.movesText.setText('Moves: ' + this.movesLeft);
                    this.comboCount = 0;
                    this.processMatches(matches);
                } else {
                    // Swap back
                    this.swapInGrid(rowA, colA, rowB, colB);
                    this.tweens.add({
                        targets: blockA,
                        x: posA.x, y: posA.y,
                        duration: SWAP_SPEED,
                        ease: 'Quad.easeInOut'
                    });
                    this.tweens.add({
                        targets: blockB,
                        x: posB.x, y: posB.y,
                        duration: SWAP_SPEED,
                        ease: 'Quad.easeInOut',
                        onComplete: () => {
                            blockA.gridRow = rowA;
                            blockA.gridCol = colA;
                            blockB.gridRow = rowB;
                            blockB.gridCol = colB;
                            this.blockSprites[rowA][colA] = blockA;
                            this.blockSprites[rowB][colB] = blockB;

                            // Shake to indicate invalid
                            this.cameras.main.shake(100, 0.005);
                            this.isProcessing = false;
                        }
                    });
                }
            }
        });
    }

    swapInGrid(r1, c1, r2, c2) {
        const temp = this.grid[r1][c1];
        this.grid[r1][c1] = this.grid[r2][c2];
        this.grid[r2][c2] = temp;
    }

    findAllMatches() {
        const matched = new Set();

        // Horizontal
        for (let r = 0; r < BOARD_ROWS; r++) {
            for (let c = 0; c <= BOARD_COLS - MATCH_MIN; c++) {
                const color = this.grid[r][c];
                if (color === -1) continue;
                let count = 1;
                while (c + count < BOARD_COLS && this.grid[r][c + count] === color) count++;
                if (count >= MATCH_MIN) {
                    for (let i = 0; i < count; i++) matched.add(r + ',' + (c + i));
                }
            }
        }

        // Vertical
        for (let c = 0; c < BOARD_COLS; c++) {
            for (let r = 0; r <= BOARD_ROWS - MATCH_MIN; r++) {
                const color = this.grid[r][c];
                if (color === -1) continue;
                let count = 1;
                while (r + count < BOARD_ROWS && this.grid[r + count][c] === color) count++;
                if (count >= MATCH_MIN) {
                    for (let i = 0; i < count; i++) matched.add((r + i) + ',' + c);
                }
            }
        }

        return Array.from(matched).map(key => {
            const [r, c] = key.split(',').map(Number);
            return { row: r, col: c };
        });
    }

    processMatches(matches) {
        this.comboCount++;
        const comboMultiplier = Math.pow(COMBO_MULTIPLIER, this.comboCount - 1);
        const points = Math.floor(matches.length * SCORE_PER_BLOCK * comboMultiplier);
        this.score += points;
        this.scoreText.setText('Score: ' + this.score);

        // Show combo text
        if (this.comboCount > 1) {
            this.comboText.setText('Combo x' + this.comboCount + '! +' + points);
            this.comboText.setAlpha(1);
            this.tweens.add({
                targets: this.comboText,
                alpha: 0,
                y: 30,
                duration: 800,
                ease: 'Quad.easeOut',
                onComplete: () => { this.comboText.y = 50; }
            });
        }

        // Camera shake for big matches
        if (matches.length >= 5) {
            this.cameras.main.shake(200, 0.008);
        }

        // Destroy matched blocks with particle effects
        const destroyPromises = [];
        for (const m of matches) {
            const sprite = this.blockSprites[m.row][m.col];
            if (sprite) {
                this.spawnParticles(sprite.x, sprite.y, BLOCK_COLORS[this.grid[m.row][m.col]].hex);
                destroyPromises.push(this.destroyBlockAnimated(sprite));
            }
            this.grid[m.row][m.col] = -1;
            this.blockSprites[m.row][m.col] = null;
        }

        // Wait for destruction animations, then collapse and refill
        this.time.delayedCall(250, () => {
            this.collapseBoard(() => {
                this.refillBoard(() => {
                    // Check for chain matches
                    const newMatches = this.findAllMatches();
                    if (newMatches.length > 0) {
                        this.processMatches(newMatches);
                    } else {
                        this.isProcessing = false;
                        // Check game over
                        if (this.movesLeft <= 0) {
                            this.time.delayedCall(300, () => {
                                this.scene.start('GameOverScene', { score: this.score });
                            });
                        }
                    }
                });
            });
        });
    }

    destroyBlockAnimated(sprite) {
        this.tweens.add({
            targets: sprite,
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 200,
            ease: 'Back.easeIn',
            onComplete: () => {
                sprite.destroy();
            }
        });
    }

    spawnParticles(x, y, color) {
        const count = 8;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Phaser.Math.FloatBetween(-0.3, 0.3);
            const speed = Phaser.Math.Between(60, 160);
            const size = Phaser.Math.Between(3, 8);
            const particle = this.add.circle(x, y, size, color, 1).setDepth(20);

            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * speed,
                y: y + Math.sin(angle) * speed,
                alpha: 0,
                scaleX: 0.2,
                scaleY: 0.2,
                duration: Phaser.Math.Between(300, 600),
                ease: 'Quad.easeOut',
                onComplete: () => { particle.destroy(); }
            });
        }
    }

    collapseBoard(callback) {
        let maxDelay = 0;

        for (let c = 0; c < BOARD_COLS; c++) {
            let writeRow = BOARD_ROWS - 1;
            for (let r = BOARD_ROWS - 1; r >= 0; r--) {
                if (this.grid[r][c] !== -1) {
                    if (writeRow !== r) {
                        // Move block down
                        this.grid[writeRow][c] = this.grid[r][c];
                        this.grid[r][c] = -1;

                        const sprite = this.blockSprites[r][c];
                        this.blockSprites[r][c] = null;
                        this.blockSprites[writeRow][c] = sprite;

                        if (sprite) {
                            sprite.gridRow = writeRow;
                            sprite.gridCol = c;
                            const targetPos = this.getBlockPos(writeRow, c);
                            const distance = writeRow - r;
                            const delay = distance * 30;
                            const duration = FALL_SPEED * distance;
                            maxDelay = Math.max(maxDelay, delay + duration);

                            this.tweens.add({
                                targets: sprite,
                                y: targetPos.y,
                                duration: duration,
                                delay: delay,
                                ease: 'Bounce.easeOut'
                            });
                        }
                    }
                    writeRow--;
                }
            }
        }

        this.time.delayedCall(maxDelay + 50, callback);
    }

    refillBoard(callback) {
        let maxDelay = 0;

        for (let c = 0; c < BOARD_COLS; c++) {
            let emptyCount = 0;
            for (let r = BOARD_ROWS - 1; r >= 0; r--) {
                if (this.grid[r][c] === -1) emptyCount++;
            }

            let fillIndex = 0;
            for (let r = BOARD_ROWS - 1; r >= 0; r--) {
                if (this.grid[r][c] === -1) {
                    const newColor = this.randomColorIndex();
                    this.grid[r][c] = newColor;

                    const targetPos = this.getBlockPos(r, c);
                    const startY = BOARD_OFFSET_Y - (emptyCount - fillIndex) * CELL_SIZE - CELL_SIZE / 2;

                    const sprite = this.createBlockSprite(r, c, newColor);
                    sprite.y = startY;
                    this.blockSprites[r][c] = sprite;

                    const delay = fillIndex * 40;
                    const duration = FALL_SPEED * (emptyCount - fillIndex + 1);
                    maxDelay = Math.max(maxDelay, delay + duration);

                    this.tweens.add({
                        targets: sprite,
                        y: targetPos.y,
                        duration: duration,
                        delay: delay,
                        ease: 'Bounce.easeOut'
                    });

                    fillIndex++;
                }
            }
        }

        this.time.delayedCall(maxDelay + 50, callback);
    }

    update() {
        // Game logic handled via events/tweens
    }
}
