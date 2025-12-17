/*************************************************
 * ОСНОВНІ НАЛАШТУВАННЯ
 *************************************************/
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GRAVITY = 500;         // "водяна" гравітація
const FRICTION = 0.9;      // фрикція (плавання)
const WORLD_SPEED = 250;

const GROUND_Y = canvas.height - 60;

/*************************************************
 * СТАН ГРИ
 *************************************************/
let gameOver = false;
let gameWin = false;
let coinCount = 0;

/*************************************************
 * ОБРОБКА КЛАВІАТУРИ
 *************************************************/
const keys = {};

document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

/*************************************************
 * БАЗОВИЙ КЛАС
 *************************************************/
class GameObject {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;
    }
    update(dt) {}
    draw() {}
}

/*************************************************
 * ГРАВЕЦЬ
 *************************************************/
class Player extends GameObject {
    constructor(x, y) {
        super(x, y, 40, 40);
        this.velocityX = 0;
        this.velocityY = 0;


        this.canPushOff = false;

        this.moveForce = 400;
        this.jumpForce = 400;
    }

    update(dt) {
        // керування (плавання)
        if (keys["a"]) this.velocityX -= this.moveForce * dt;
        if (keys["d"]) this.velocityX += this.moveForce * dt;
        if (keys["s"]) this.velocityY += this.moveForce * dt;

        // відштовхування
        if (keys["w"] && this.canPushOff) {
            this.velocityY = -this.jumpForce;
            this.canPushOff = false;
        }


        // гравітація
        this.velocityY += GRAVITY * dt;

        // фрикція
        this.velocityX *= FRICTION;
      

        // рух
        this.x += this.velocityX * dt;
        this.y += this.velocityY * dt;
    }

    draw() {
        ctx.fillStyle = "yellow";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

/*************************************************
 * ПЛАТФОРМА
 *************************************************/
class Platform extends GameObject {
    update(dt) {
        this.x -= WORLD_SPEED * dt;
    }

    draw() {
        ctx.fillStyle = "#654321";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

/*************************************************
 * МОНЕТА
 *************************************************/
class Coin extends GameObject {
    constructor(x, y) {
        super(x, y, 20, 20);
        this.collected = false;
    }

    update(dt) {
        this.x -= WORLD_SPEED * dt;
    }

    draw() {
        if (this.collected) return;
        ctx.fillStyle = "pink";
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y + 10, 10, 0, Math.PI * 2);
        ctx.fill();
    }
}

/*************************************************
 * ФІНІШ
 *************************************************/
class Finish extends GameObject {
    update(dt) {
        this.x -= WORLD_SPEED * dt;
    }

    draw() {
        ctx.fillStyle = "green";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

/*************************************************
 * КОЛІЗІЇ
 *************************************************/
function checkCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

/*************************************************
 * СВІТ
 *************************************************/
const player = new Player(200, 100);
const platforms = [

    new Platform(0,    GROUND_Y, 1200, 80),
    new Platform(800,  GROUND_Y - 120, 300, 50),
    new Platform(1000,  GROUND_Y - 140, 100, 20),
    new Platform(1400, GROUND_Y, 600,  80),
    new Platform(1200, GROUND_Y - 200, 200, 70),
    new Platform(1500, GROUND_Y - 120, 200, 40),
    new Platform(1550, GROUND_Y - 320, 200, 70),
    new Platform(1700, GROUND_Y - 120, 250, 40),
    new Platform(2000, GROUND_Y - 380, 150, 60),
    new Platform(2200, GROUND_Y - 160, 200, 30),
    new Platform(2300, GROUND_Y, 800,  80),
    new Platform(2600, GROUND_Y - 100, 250, 60),
    new Platform(2800, GROUND_Y - 250, 200, 80),
    new Platform(3100, GROUND_Y - 240, 200, 40),
    new Platform(3200, GROUND_Y - 280, 150, 80),
    new Platform(3400, GROUND_Y, 700,  80),
    new Platform(3700, GROUND_Y - 120, 250, 40),
    new Platform(4100, GROUND_Y - 280, 180, 30),
    new Platform(4200, GROUND_Y - 150, 200, 40),
    new Platform(4400, GROUND_Y, 600, 80),
    new Platform(4600, GROUND_Y - 360, 150, 30),

];

const coins = [

    new Coin(600,  GROUND_Y - 30),
    new Coin(1600, GROUND_Y - 30),
    new Coin(2600, GROUND_Y - 30),
    new Coin(3600, GROUND_Y - 30),
    new Coin(4800, GROUND_Y - 30),

    new Coin(900,  GROUND_Y - 220),
    new Coin(1350, GROUND_Y - 300),
    new Coin(1770, GROUND_Y - 260),

    new Coin(2700, GROUND_Y - 240),
    new Coin(3050, GROUND_Y - 340),

    new Coin(3900, GROUND_Y - 280),
    new Coin(4300, GROUND_Y - 220),

    new Coin(1550, GROUND_Y - 460),
    new Coin(1950, GROUND_Y - 540),

    new Coin(2850, GROUND_Y - 490),
    new Coin(3250, GROUND_Y - 560),

    new Coin(4150, GROUND_Y - 520),
   
];

const finish = new Finish(5000, GROUND_Y - 500, 50, 600);

/*************************************************
 * UPDATE
 *************************************************/
function update(dt) {
    if (gameOver || gameWin) return;

    player.update(dt);
    player.canPushOff = false;

    platforms.forEach(p => {
        p.update(dt);
if (checkCollision(player, p)) {

    // центри
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const bx = p.x + p.width / 2;
    const by = p.y + p.height / 2;

    // відстані
    const dx = px - bx;
    const dy = py - by;

    // напіврозміри
    const halfW = (player.width + p.width) / 2;
    const halfH = (player.height + p.height) / 2;

    // перекриття
    const overlapX = halfW - Math.abs(dx);
    const overlapY = halfH - Math.abs(dy);

    if (overlapX < overlapY) {
        //  БОКОВА КОЛІЗІЯ
        if (dx > 0) {
            player.x += overlapX;
        } else {
            player.x -= overlapX;
        }
        player.velocityX = 0;

    } else {
        //  ВЕРТИКАЛЬНА КОЛІЗІЯ
        if (dy > 0) {
            // знизу (стеля)
            player.y += overlapY;
            player.velocityY = 0;
        } else {
            // зверху (земля)
            player.y -= overlapY;
            player.velocityY = 0;
            player.canPushOff = true; // ✔ тільки тут
        }
    }
}



    });

    coins.forEach(c => {
        c.update(dt);
        if (!c.collected && checkCollision(player, c)) {
            c.collected = true;
            coinCount++;
        }
    });

    finish.update(dt);
    if (checkCollision(player, finish)) gameWin = true;

    // програш
    if (player.x + player.width < 0) gameOver = true;
    if (player.y > GROUND_Y + 200) gameOver = true;
    if(player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
        player.velocityX = 0;
    }
}

/*************************************************
 * RENDER
 *************************************************/
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    platforms.forEach(p => p.draw());
    coins.forEach(c => c.draw());
    finish.draw();
    player.draw();

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText(`Coins: ${coinCount}`, 20, 30);

    if (gameOver) {
        ctx.fillText(`You lose! Coins: ${coinCount}`, canvas.width / 2 - 50, canvas.height / 2);
    }

    if (gameWin) {
        ctx.fillText(
            `You win! Coins: ${coinCount}`,
            canvas.width / 2 - 120,
            canvas.height / 2
        );
    }
}

/*************************************************
 * GAME LOOP
 *************************************************/
let lastTime = performance.now();

function gameLoop(time) {
    const dt = (time - lastTime) / 1000;
    lastTime = time;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
