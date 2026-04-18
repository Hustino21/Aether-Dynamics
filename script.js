window.tailwind = window.tailwind || {};
window.tailwind.config = {
    darkMode: "class",
    theme: {
        extend: {
            "colors": {
                "tertiary-container": "#ffb13b",
                "secondary-fixed": "#d9e3f6",
                "surface-container-highest": "#2d3449",
                "surface": "#0b1326",
                "primary": "#8aebff",
                "on-secondary-container": "#afb9cb",
                "surface-bright": "#31394d",
                "inverse-primary": "#006877",
                "surface-container-high": "#222a3d",
                "secondary": "#bdc7d9",
                "on-primary": "#00363e",
                "outline-variant": "#3c494c",
                "on-surface": "#dae2fd",
                "primary-fixed-dim": "#2fd9f4",
                "on-secondary-fixed-variant": "#3d4756",
                "tertiary-fixed-dim": "#ffb957",
                "error-container": "#93000a",
                "inverse-surface": "#dae2fd",
                "on-secondary": "#27313f",
                "on-background": "#dae2fd",
                "secondary-container": "#404a59",
                "on-tertiary-container": "#6e4600",
                "background": "#0b1326",
                "on-error-container": "#ffdad6",
                "inverse-on-surface": "#283044",
                "surface-dim": "#0b1326",
                "on-tertiary-fixed-variant": "#643f00",
                "surface-variant": "#2d3449",
                "surface-container-lowest": "#060e20",
                "surface-container-low": "#131b2e",
                "on-primary-fixed-variant": "#004e5a",
                "error": "#ffb4ab",
                "on-tertiary": "#462b00",
                "tertiary-fixed": "#ffddb5",
                "primary-container": "#22d3ee",
                "surface-container": "#171f33",
                "on-surface-variant": "#bbc9cd",
                "on-secondary-fixed": "#121c2a",
                "secondary-fixed-dim": "#bdc7d9",
                "primary-fixed": "#a2eeff",
                "on-primary-container": "#005763",
                "on-tertiary-fixed": "#2a1800",
                "tertiary": "#ffd6a3",
                "on-error": "#690005",
                "outline": "#859397",
                "surface-tint": "#2fd9f4",
                "on-primary-fixed": "#001f25"
            },
            "borderRadius": {
                "DEFAULT": "0.125rem",
                "lg": "0.25rem",
                "xl": "0.5rem",
                "full": "0.75rem"
            },
            "spacing": {},
            "fontFamily": {
                "headline": ["Space Grotesk", "sans-serif"],
                "body": ["Inter", "sans-serif"],
                "label": ["Manrope", "sans-serif"]
            }
        },
    },
};

// Very basic vanilla JS game logic

// ... [Keep your window.tailwind config exactly as is above this] ...

// Wait for the HTML to fully load before initializing the game
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const scoreDisplay = document.getElementById('score-display');
        const startScreen = document.getElementById('start-screen');
        const gameOverScreen = document.getElementById('game-over-screen');
        const finalScore = document.getElementById('final-score');
        const startBtn = document.getElementById('start-btn');
        const restartBtn = document.getElementById('restart-btn');

        let isPlaying = false;
        let score = 0;
        let frameCount = 0;
        let obstacles = [];

        // Player object
        const player = {
        x: 50,
        y: 200,
        width: 40,  // Increased width
        height: 20, // Increased height
        dy: 0,
        speed: 5
    };

        function drawPlayer() {
        ctx.fillStyle = '#8aebff'; // primary color
        ctx.beginPath();

        // Start at the nose
        ctx.moveTo(player.x + player.width, player.y + player.height / 2);

        // Top edge of the body to the cockpit
        ctx.lineTo(player.x + player.width * 0.75, player.y + player.height * 0.3);
        ctx.lineTo(player.x + player.width * 0.5, player.y + player.height * 0.3);

        // Top wing
        ctx.lineTo(player.x + player.width * 0.4, player.y);
        ctx.lineTo(player.x + player.width * 0.2, player.y);
        ctx.lineTo(player.x + player.width * 0.3, player.y + player.height * 0.3);

        // Tail section
        ctx.lineTo(player.x, player.y + player.height * 0.3);
        ctx.lineTo(player.x, player.y + player.height * 0.7);
        ctx.lineTo(player.x + player.width * 0.3, player.y + player.height * 0.7);

        // Bottom wing
        ctx.lineTo(player.x + player.width * 0.2, player.y + player.height);
        ctx.lineTo(player.x + player.width * 0.4, player.y + player.height);
        ctx.lineTo(player.x + player.width * 0.5, player.y + player.height * 0.7);

        // Bottom edge of the body back to the nose
        ctx.lineTo(player.x + player.width * 0.75, player.y + player.height * 0.7);
        
        ctx.closePath();
        ctx.fill();
    }

        function drawObstacles() {
            ctx.fillStyle = '#ffb4ab'; // error
            obstacles.forEach(obs => {
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            });
        }

        function updateObstacles() {
            // Generate
            if (frameCount % 60 === 0) {
                const height = Math.random() * (canvas.height - 100) + 20;
                const gap = 120;
                
                // top obstacle
                obstacles.push({
                    x: canvas.width,
                    y: 0,
                    width: 20,
                    height: height
                });
                
                // bottom obstacle
                obstacles.push({
                    x: canvas.width,
                    y: height + gap,
                    width: 20,
                    height: canvas.height - height - gap
                });
            }

            // Move
            obstacles.forEach(obs => {
                obs.x -= 4; // speed
            });

            // Remove off-screen
            obstacles = obstacles.filter(obs => obs.x + obs.width > 0);
        }

        function checkCollision() {
            for (let obs of obstacles) {
                if (
                    player.x < obs.x + obs.width &&
                    player.x + player.width > obs.x &&
                    player.y < obs.y + obs.height &&
                    player.y + player.height > obs.y
                ) {
                    gameOver();
                }
            }
            
            // Bounds check
            if (player.y < 0 || player.y + player.height > canvas.height) {
                gameOver();
            }
        }

        function updateScore() {
            if (frameCount % 10 === 0) {
                score++;
                scoreDisplay.innerText = score;
            }
        }

        function gameLoop() {
            if (!isPlaying) return;

            // Clear
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update player
            player.y += player.dy;

            updateObstacles();
            drawObstacles();
            drawPlayer();
            checkCollision();
            updateScore();

            frameCount++;
            requestAnimationFrame(gameLoop);
        }

        function startGame() {
            isPlaying = true;
            score = 0;
            frameCount = 0;
            obstacles = [];
            player.y = 200;
            player.dy = 0;
            scoreDisplay.innerText = score;
            startScreen.classList.add('hidden');
            gameOverScreen.classList.add('hidden');
            gameLoop();
        }

        function gameOver() {
            isPlaying = false;
            gameOverScreen.classList.remove('hidden');
            finalScore.innerText = score;
        }

        // Controls
       // Controls
        document.addEventListener('keydown', (e) => {
            // Prevent default scrolling for arrow keys, but only if the game is actively playing
            if (isPlaying && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                e.preventDefault();
            }

            if (!isPlaying) return;
            if (e.key === 'ArrowUp') player.dy = -player.speed;
            if (e.key === 'ArrowDown') player.dy = player.speed;
        });

        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') player.dy = 0;
        });

        startBtn.addEventListener('click', startGame);
        restartBtn.addEventListener('click', startGame);
    }
});

// ... [Keep ParticleNetwork class and bottom initialization code as is] ...

// --- INTERACTIVE UI OVERHAUL ---

// 1. Particle Background System
class ParticleNetwork {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'bg-canvas';
        document.body.prepend(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 150 };
        this.init();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        });
        this.animate();
    }
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.initParticles();
    }
    initParticles() {
        this.particles = [];
        const numParticles = (this.canvas.width * this.canvas.height) / 15000;
        for (let i = 0; i < numParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 0.1
            });
        }
    }
    init() {
        this.resize();
    }
    animate() {
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            let p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
            
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(138, 235, 255, 0.3)';
            this.ctx.fill();
            
            // Connect
            for (let j = i; j < this.particles.length; j++) {
                let p2 = this.particles[j];
                let dx = p.x - p2.x;
                let dy = p.y - p2.y;
                let distance = Math.sqrt(dx*dx + dy*dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(138, 235, 255, ${0.15 - distance/1000})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }

            // Mouse interaction
            if (this.mouse.x) {
                let dx = this.mouse.x - p.x;
                let dy = this.mouse.y - p.y;
                let distance = Math.sqrt(dx*dx + dy*dy);
                if (distance < this.mouse.radius) {
                    p.x -= dx * 0.01;
                    p.y -= dy * 0.01;
                }
            }
        }
    }
}

// Custom Hover Cursor removed as requested.

// 3. Magnetic Element Logic
class MagneticElement {
    constructor(el) {
        this.el = el;
        this.bindEvents();
    }
    bindEvents() {
        this.el.addEventListener('mousemove', (e) => {
            const rect = this.el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            this.el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        this.el.addEventListener('mouseleave', () => {
            this.el.style.transform = `translate(0px, 0px)`;
            this.el.style.transition = `transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)`;
        });
        this.el.addEventListener('mouseenter', () => {
            this.el.style.transition = 'none';
        });
    }
}

// 3D Tilt Card and Decryption Text removed as requested.

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {

    // Subsystems Init
    if (window.innerWidth > 768) {
        new ParticleNetwork();
        document.querySelectorAll('.magnetic').forEach(el => new MagneticElement(el));
    }

    // Observers
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const generalObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Bind Animate on Scroll
    document.querySelectorAll('.animate-on-scroll').forEach(el => generalObserver.observe(el));
});
