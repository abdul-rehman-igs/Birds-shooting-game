const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const manImg = new Image();
manImg.src = 'man gun.gif';
const birdImg = new Image();
birdImg.src = 'bird.gif';
const bulletImg = new Image();
bulletImg.src = 'bullet_9.png';

const COMPUTER_FIRE_INTERVAL = 200; // milliseconds for computer
const MOBILE_FIRE_INTERVAL = 1500;   // milliseconds for mobile

let score = 0;
let gameDuration = 60000; // 1 minute
let gameEnded = false;
let startTime = Date.now();
let isMobile = false;
let autoFire = false;

const man = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    width: 50,
    height: 75,
    speed: 5,
    moveLeft: false,
    moveRight: false,
    shooting: false,
    draw() {
        ctx.drawImage(manImg, this.x, this.y, this.width, this.height);
    }
};

let bullets = [];
let birds = [];
let lastBulletTime = 0;

class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 10;
        this.height = 20;
    }

    draw() {
        ctx.drawImage(bulletImg, this.x, this.y, this.width, this.height);
        this.y -= 5;
    }
}

class Bird {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * -100;
        this.width = 50;
        this.height = 50;
        this.speed = Math.random() * 2 + 1;
    }

    draw() {
        ctx.drawImage(birdImg, this.x, this.y, this.width, this.height);
        this.y += this.speed;

        if (this.y > canvas.height) {
            this.y = Math.random() * -100;
            this.x = Math.random() * canvas.width;
            this.speed = Math.random() * 2 + 1;
        }
    }
}

function spawnBirds() {
    birds.push(new Bird());
    if (!gameEnded) {
        setTimeout(spawnBirds, Math.random() * 1000);
    }
}

function handleBullets() {
    const now = Date.now();
    const fireInterval = isMobile ? MOBILE_FIRE_INTERVAL : COMPUTER_FIRE_INTERVAL;
    
    if (autoFire || (man.shooting && now - lastBulletTime > fireInterval)) {
        bullets.push(new Bullet(man.x + man.width / 2 - 5, man.y));
        lastBulletTime = now;
    }

    for (let i = 0; i < bullets.length; i++) {
        bullets[i].draw();
        for (let j = 0; j < birds.length; j++) {
            if (
                bullets[i].x < birds[j].x + birds[j].width &&
                bullets[i].x + bullets[i].width > birds[j].x &&
                bullets[i].y < birds[j].y + birds[j].height &&
                bullets[i].y + bullets[i].height > birds[j].y
            ) {
                bullets.splice(i, 1);
                birds.splice(j, 1);
                score++;
                break;
            }
        }
    }
}

function handleBirds() {
    for (let i = 0; i < birds.length; i++) {
        birds[i].draw();
    }
}

function displayScore() {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);
}

function updateTimer() {
    const now = Date.now();
    const timeLeft = Math.max(0, gameDuration - (now - startTime));
    document.getElementById('timer').innerText = `Time: ${Math.ceil(timeLeft / 1000)}s`;
    if (timeLeft <= 0 && !gameEnded) {
        endGame();
    }
}

function endGame() {
    gameEnded = true;
    const overlay = document.getElementById('overlay');
    const scoreElement = document.getElementById('score');
    overlay.style.display = 'flex';
    scoreElement.innerText = `Game Over! Your score: ${score}`;
}

function animate() {
    if (!gameEnded) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        man.draw();
        handleBullets();
        handleBirds();
        displayScore();
        updateTimer();

        if (man.moveLeft && man.x > 0) {
            man.x -= man.speed;
        }
        if (man.moveRight && man.x + man.width < canvas.width) {
            man.x += man.speed;
        }

        requestAnimationFrame(animate);
    }
}

function handleTouchMove(e) {
    const touch = e.touches[0];
    const touchX = touch.clientX - canvas.offsetLeft;
    if (touchX < man.x) {
        man.moveLeft = true;
        man.moveRight = false;
    } else if (touchX > man.x + man.width) {
        man.moveRight = true;
        man.moveLeft = false;
    } else {
        man.moveLeft = false;
        man.moveRight = false;
    }
}

function handleTouchEnd() {
    man.moveLeft = false;
    man.moveRight = false;
}

function handleTouchStart() {
    if (autoFire) {
        const now = Date.now();
        if (now - lastBulletTime > MOBILE_FIRE_INTERVAL) {
            bullets.push(new Bullet(man.x + man.width / 2 - 5, man.y));
            lastBulletTime = now;
        }
    }
}

document.getElementById('computerButton').addEventListener('click', function() {
    isMobile = false;
    autoFire = false;
    document.getElementById('platformPrompt').style.display = 'none';
    startGame();
});

document.getElementById('mobileButton').addEventListener('click', function() {
    isMobile = true;
    autoFire = true;
    document.getElementById('platformPrompt').style.display = 'none';
    startGame();
});

function startGame() {
    score = 0;
    birds = [];
    bullets = [];
    gameEnded = false;
    startTime = Date.now();
    lastBulletTime = 0;
    spawnBirds();
    setTimeout(endGame, gameDuration);
    animate();

    if (isMobile) {
        canvas.addEventListener('touchstart', handleTouchStart);
        canvas.addEventListener('touchmove', handleTouchMove);
        canvas.addEventListener('touchend', handleTouchEnd);
    } else {
        window.addEventListener('keydown', function(e) {
            if (e.code === 'ArrowLeft') {
                man.moveLeft = true;
            } else if (e.code === 'ArrowRight') {
                man.moveRight = true;
            } else if (e.code === 'Space') {
                man.shooting = true;
            }
        });

        window.addEventListener('keyup', function(e) {
            if (e.code === 'ArrowLeft') {
                man.moveLeft = false;
            } else if (e.code === 'ArrowRight') {
                man.moveRight = false;
            } else if (e.code === 'Space') {
                man.shooting = false;
            }
        });
    }
}

document.getElementById('restartButton').addEventListener('click', function() {
    document.getElementById('overlay').style.display = 'none';
    startGame();
});
