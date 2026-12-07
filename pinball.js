class PinballGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game State
        this.score = 0;
        this.level = 1;
        this.balls = 3;
        this.isGameOver = false;
        this.ballLaunched = false;
        
        // Physics Objects
        this.ball = {
            x: 375,
            y: 550,
            radius: 8,
            vx: 0,
            vy: 0,
            gravity: 0.18,
            friction: 0.995 // Slightly less friction for more energy
        };
        
        this.flippers = [
            { x: 100, y: 520, length: 75, angle: 0.5, targetAngle: 0.5, side: 'left', key: 'a' },
            { x: 260, y: 520, length: 75, angle: Math.PI - 0.5, targetAngle: Math.PI - 0.5, side: 'right', key: 'd' }
        ];
        
        this.stuckTimer = 0;
        this.lastY = 0;

        // Static Table Boundaries (Line segments)
        this.boundaries = [
            // Outer Walls
            { x1: 5, y1: 100, x2: 5, y2: 595 },   // Left
            { x1: 395, y1: 100, x2: 395, y2: 595 }, // Right
            
            // Curved Top
            { x1: 5, y1: 100, x2: 40, y2: 30 },
            { x1: 40, y1: 30, x2: 150, y2: 5 },
            { x1: 150, y1: 5, x2: 250, y2: 5 },
            { x1: 250, y1: 5, x2: 360, y2: 30 },
            { x1: 360, y1: 30, x2: 395, y2: 100 },

            // Launch Lane (Plunger corridor)
            { x1: 350, y1: 120, x2: 350, y2: 600 },
            { x1: 350, y1: 120, x2: 310, y2: 80 }, // Smoother funnel out
            
            // Slingshots (The angled guides that push the ball to flippers)
            { x1: 5, y1: 420, x2: 100, y2: 520 },  // Left pivot point
            { x1: 350, y1: 420, x2: 260, y2: 520 }  // Right pivot point
        ];
        
        this.bumpers = [
            { x: 150, y: 150, radius: 25, color: '#ff00ff' },
            { x: 250, y: 150, radius: 25, color: '#00ffff' },
            { x: 200, y: 220, radius: 25, color: '#ff6821' }
        ];
        
        this.keys = {};
        this.init();
    }
    
    init() {
        window.addEventListener('keydown', (e) => this.keys[e.key.toLowerCase()] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key.toLowerCase()] = false);
        this.gameLoop();
    }

    reset() {
        this.score = 0;
        this.level = 1;
        this.balls = 3;
        this.isGameOver = false;
        this.ballLaunched = false;
        this.ball.x = 375;
        this.ball.y = 580;
        this.ball.vx = 0;
        this.ball.vy = 0;
    }
    
    update() {
        if (this.keys['r']) {
            this.reset();
            return;
        }

        if (this.isGameOver) return;

        // Sub-stepping for physics stability
        const subSteps = 8;
        for (let i = 0; i < subSteps; i++) {
            this.physicsStep(1 / subSteps);
        }
    }

    physicsStep(stepSize) {
        // Flipper logic (only update angles once per frame, or scale velocity)
        this.flippers.forEach(f => {
            const prevAngle = f.angle;
            if (this.keys[f.key]) {
                f.targetAngle = f.side === 'left' ? -0.2 : Math.PI + 0.2;
            } else {
                f.targetAngle = f.side === 'left' ? 0.6 : Math.PI - 0.6;
            }
            f.angle += (f.targetAngle - f.angle) * 0.4 * stepSize;
            f.angularVelocity = f.angle - prevAngle;
        });
        
        // Ball Launch logic
        if (!this.ballLaunched) {
            // Keep ball in plunger
            this.ball.x = 375;
            this.ball.y = 580;
            this.ball.vx = 0;
            this.ball.vy = 0;

            if (this.keys['enter'] || this.keys[' ']) {
                this.ballLaunched = true;
                this.ball.vy = -20; // Boosted launch
                this.ball.vx = (Math.random() - 0.5) * 2;
                this.stuckTimer = 0;
            }
            return; // Don't run physics while waiting for launch
        }
        
        // Ball Physics
        const difficultyMultiplier = 1 + (this.level - 1) * 0.08;
        this.ball.vy += this.ball.gravity * difficultyMultiplier * stepSize;
        
        // Dynamic Friction (level-based)
        const currentFriction = Math.pow(Math.min(0.998, 0.995 + (this.level - 1) * 0.0001), stepSize);
        
        // Cap velocity for stability
        const maxVel = 22 + (this.level - 1) * 0.1;
        const currentVel = Math.sqrt(this.ball.vx * this.ball.vx + this.ball.vy * this.ball.vy);
        if (currentVel > maxVel) {
            this.ball.vx = (this.ball.vx / currentVel) * maxVel;
            this.ball.vy = (this.ball.vy / currentVel) * maxVel;
        }

        this.ball.vx *= currentFriction;
        this.ball.vy *= currentFriction;
        
        // Static Boundary Collisions
        this.boundaries.forEach(line => {
            const dx = line.x2 - line.x1;
            const dy = line.y2 - line.y1;
            const lenSq = dx * dx + dy * dy;
            const t = Math.max(0, Math.min(1, ((this.ball.x - line.x1) * dx + (this.ball.y - line.y1) * dy) / lenSq));
            
            const closestX = line.x1 + t * dx;
            const closestY = line.y1 + t * dy;
            
            const distDx = this.ball.x - closestX;
            const distDy = this.ball.y - closestY;
            const dist = Math.sqrt(distDx * distDx + distDy * distDy);
            
            if (dist < this.ball.radius) {
                const nx = distDx / dist;
                const ny = distDy / dist;
                
                // Reflect velocity with slight randomness
                const dot = this.ball.vx * nx + this.ball.vy * ny;
                const bounce = 0.85;
                this.ball.vx = (this.ball.vx - 2 * dot * nx) * bounce;
                this.ball.vy = (this.ball.vy - 2 * dot * ny) * bounce;
                
                // Add a tiny bit of random horizontal kick to break loops
                this.ball.vx += (Math.random() - 0.5) * 0.3;
                
                // Position correction to prevent sticking (slightly larger offset)
                this.ball.x = closestX + nx * (this.ball.radius + 2);
                this.ball.y = closestY + ny * (this.ball.radius + 2);
            }
        });

        // Flipper Collision
        this.flippers.forEach(f => {
            const endX = f.x + Math.cos(f.angle) * f.length;
            const endY = f.y + Math.sin(f.angle) * f.length;
            
            // Vector from pivot to ball
            const dbx = this.ball.x - f.x;
            const dby = this.ball.y - f.y;
            
            // Projection of ball onto flipper line
            const flX = Math.cos(f.angle);
            const flY = Math.sin(f.angle);
            const t = Math.max(0, Math.min(f.length, dbx * flX + dby * flY));
            
            const closestX = f.x + t * flX;
            const closestY = f.y + t * flY;
            
            const dx = this.ball.x - closestX;
            const dy = this.ball.y - closestY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < this.ball.radius + 5) {
                // Collision detected
                const normalX = dx / dist;
                const normalY = dy / dist;
                
                // Reflection
                const dot = this.ball.vx * normalX + this.ball.vy * normalY;
                this.ball.vx = (this.ball.vx - 2 * dot * normalX) * 0.8;
                this.ball.vy = (this.ball.vy - 2 * dot * normalY) * 0.8;
                
                // Add flipper kick
                if (Math.abs(f.angularVelocity) > 0.005) {
                    const kickPower = f.angularVelocity * 250; // Massively boosted power
                    this.ball.vx += -normalY * kickPower;
                    this.ball.vy += normalX * kickPower;
                }
                
                // Offset ball to prevent sticking
                this.ball.x = closestX + normalX * (this.ball.radius + 6);
                this.ball.y = closestY + normalY * (this.ball.radius + 6);
            }
        });

        this.ball.x += this.ball.vx * stepSize;
        this.ball.y += this.ball.vy * stepSize;
        
        // Bumper Collisions
        this.bumpers.forEach(b => {
            const dx = this.ball.x - b.x;
            const dy = this.ball.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < b.radius + this.ball.radius) {
                const angle = Math.atan2(dy, dx);
                const bouncePower = 8 * difficultyMultiplier;
                this.ball.vx = Math.cos(angle) * bouncePower;
                this.ball.vy = Math.sin(angle) * bouncePower;
                this.score += 100;
                
                // Level Up Logic
                const newLevel = Math.min(100, Math.floor(this.score / 1000) + 1);
                if (newLevel > this.level) {
                    this.level = newLevel;
                }

                // Position correction for bumpers
                this.ball.x = b.x + Math.cos(angle) * (b.radius + this.ball.radius + 1);
                this.ball.y = b.y + Math.sin(angle) * (b.radius + this.ball.radius + 1);
            }
        });

        // Ironclad Boundary Clamping (Outer walls: 5 to 395)
        // This MUST be the last thing in the physics step
        const minX = 5 + this.ball.radius;
        const maxX = 395 - this.ball.radius;
        const minY = 5 + this.ball.radius;

        if (this.ball.x < minX || this.ball.x > maxX) {
            this.ball.vx *= -0.5; // Stronger dampening on wall clip
            this.ball.x = Math.max(minX, Math.min(maxX, this.ball.x));
        }
        if (this.ball.y < minY) {
            this.ball.vy *= -0.5;
            this.ball.y = Math.max(minY, this.ball.y);
        }
        
        // Out of Bounds & Stuck Check
        if (Math.abs(this.ball.y - this.lastY) < 0.1 && !this.isGameOver && this.ball.y < 540) {
            this.stuckTimer++;
            if (this.stuckTimer > 180) { // ~3 seconds at 60fps
                this.ball.vx += (Math.random() - 0.5) * 5;
                this.ball.vy -= 2;
                this.stuckTimer = 0;
            }
        } else {
            this.stuckTimer = 0;
        }
        this.lastY = this.ball.y;

        if (this.ball.y > this.height) {
            this.balls--;
            if (this.balls <= 0) {
                this.isGameOver = true;
            } else {
                this.ballLaunched = false;
                this.ball.x = 375;
                this.ball.y = 580;
                this.ball.vx = 0;
                this.ball.vy = 0;
            }
        }
    }
    
    draw() {
        this.ctx.fillStyle = '#0a0a2a'; // Deep space blue
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Boundaries (Table Layout)
        this.ctx.strokeStyle = '#245edc';
        this.ctx.lineWidth = 3;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#245edc';
        this.boundaries.forEach(line => {
            this.ctx.beginPath();
            this.ctx.moveTo(line.x1, line.y1);
            this.ctx.lineTo(line.x2, line.y2);
            this.ctx.stroke();
        });
        this.ctx.shadowBlur = 0;

        // Plunger Area Visualization
        this.ctx.fillStyle = '#1e3c8a';
        this.ctx.fillRect(355, 560, 40, 40);
        this.ctx.strokeStyle = '#fff';
        this.ctx.strokeRect(355, 560, 40, 40);

        // Grid pattern
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        for(let i=0; i<this.width; i+=20) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.height);
            this.ctx.stroke();
        }
        
        // Bumpers
        this.bumpers.forEach(b => {
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = b.color;
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = b.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
        
        // Flippers
        this.flippers.forEach(f => {
            this.ctx.save();
            this.ctx.translate(f.x, f.y);
            this.ctx.rotate(f.angle);
            this.ctx.fillStyle = '#fff';
            this.ctx.fillRect(0, -5, f.length, 10);
            
            // Draw pivot joint
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Ball
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#e3e3e3';
        this.ctx.shadowBlur = 5;
        this.ctx.shadowColor = '#fff';
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
        
        // UI - Scoreboard Panel
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(10, 10, 160, 100);
        this.ctx.strokeStyle = '#245edc';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(10, 10, 160, 100);

        this.ctx.fillStyle = '#fff';
        this.ctx.font = '18px "Pixelify Sans", sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Score: ${this.score}`, 25, 35);
        this.ctx.fillText(`Level: ${this.level}/100`, 25, 65);
        this.ctx.fillText(`Balls: ${this.balls}`, 25, 95);
        
        if (this.isGameOver) {
            this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#ff6821';
            this.ctx.font = '40px "Pixelify Sans", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME OVER', this.width/2, this.height/2);
            this.ctx.font = '20px "Pixelify Sans", sans-serif';
            this.ctx.fillText('Press R to Restart', this.width/2, this.height/2 + 40);
        } else if (!this.ballLaunched) {
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '20px "Pixelify Sans", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Press ENTER to Launch', this.width/2, this.height - 100);
        }
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}
