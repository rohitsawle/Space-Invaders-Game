//board
let tileSize = 32;
let rows = 16;
let columns = 16;

let board;
let boardWidth = tileSize * columns; // 32 * 16
let boardHeight = tileSize * rows;   // 32 * 16
let context;

//ship
let shipWidth = tileSize * 2;
let shipHeight = tileSize;
let shipX = tileSize * columns / 2 - tileSize;
let shipY = tileSize * rows - tileSize * 2;

let ship = {
    x: shipX,
    y: shipY,
    width: shipWidth,
    height: shipHeight
};

let shipImg;
let shipVelocityX = tileSize; // ship moving speed

//Aliens
let alienArray = [];
let alienWidth = tileSize * 2;
let alienHeight = tileSize;
let alienX = tileSize;
let alienY = tileSize;
let alienImgArray = ["alien-white", "alien-cyan", "alien-magenta", "alien-yellow"];

let alienRows = 2;
let alienColumns = 3;
let alienCount = 0; // number of alive aliens
let alienVelocityX = 1; // alien moving speed

//bullets
let bulletArray = [];
let bulletVelocityY = -10; // bullet moving speed

let score = 0;

let gameOver = false;

window.onload = function () {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d"); //Used for drawing

    // load Images
    shipImg = new Image();
    shipImg.src = "./ship.png";
    shipImg.onload = function () {
        context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);
    };

    createAliens();
    requestAnimationFrame(update);
    document.addEventListener("keydown", moveShip);
    document.addEventListener("keyup", shoot);
}

function update() {
    requestAnimationFrame(update);

    if (gameOver) {
        context.fillStyle = "white";
        context.font = "25px courier";
        context.fillText("Game Over", board.width / 2 - 60, board.height / 2);

        context.font = "16px courier";
        context.fillText("Press SPACE to try again", board.width / 2 - 100, board.height / 2 + 30);
        return;
    }

    context.clearRect(0, 0, board.width, board.height);

    // draw ship 
    context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);

    // draw aliens
    for (let i = 0; i < alienArray.length; i++) {
        let alien = alienArray[i];
        if (alien.alive) {
            alien.x += alienVelocityX;

            // if alien touches the borders
            if (alien.x + alien.width >= board.width || alien.x <= 0) {
                alienVelocityX *= -1;
                alien.x += alienVelocityX * 2;

                // move all aliens down by one row
                for (let j = 0; j < alienArray.length; j++) {
                    alienArray[j].y += alienHeight;
                }
            }

            context.drawImage(alien.img, alien.x, alien.y, alien.width, alien.height);

            if (alien.y >= ship.y) {
                gameOver = true;
            }
        }
    }

    // draw bullets
    for (let i = 0; i < bulletArray.length; i++) {
        let bullet = bulletArray[i];
        bullet.y += bulletVelocityY;
        context.fillStyle = "white";
        context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

        // bullet collision with aliens
        for (let j = 0; j < alienArray.length; j++) {
            let alien = alienArray[j];
            if (!bullet.used && alien.alive && detectCollision(bullet, alien)) {
                bullet.used = true;
                alien.alive = false;
                alienCount--;
                score += 100;
            }
        }
    }

    // clear bullets out of bounds or used
    while (bulletArray.length > 0 && (bulletArray[0].used || bulletArray[0].y < 0)) {
        bulletArray.shift();
    }

    // next level
    if (alienCount === 0) {
        alienColumns = Math.min(alienColumns + 1, columns / 2 - 2); // cap at 6
        alienRows = Math.min(alienRows + 1, rows - 4);              // cap at 12
        alienVelocityX += 0.2; // increase alien speed
        alienArray = [];
        bulletArray = [];
        createAliens();
    }

    // draw score
    context.fillStyle = "white";
    context.font = "16px courier";
    context.fillText("Score: " + score.toString(), 5, 20);
}

function moveShip(e) {
    if (gameOver) return;

    if (e.code === "ArrowLeft" && ship.x - shipVelocityX >= 0) {
        ship.x -= shipVelocityX; // move left one tile
    }
    else if (e.code === "ArrowRight" && ship.x + shipVelocityX + ship.width <= board.width) {
        ship.x += shipVelocityX; // move right one tile
    }
}

function createAliens() {
    for (let c = 0; c < alienColumns; c++) {
        for (let r = 0; r < alienRows; r++) {
            let alienImgObj = new Image();
            alienImgObj.src = RandomImg() + ".png";

            let alien = {
                img: alienImgObj,
                x: alienX + c * alienWidth,
                y: alienY + r * alienHeight,
                width: alienWidth,
                height: alienHeight,
                alive: true
            };
            alienArray.push(alien);
        }
    }
    alienCount = alienArray.length;
}

function RandomImg() {
    let randomIndex = Math.floor(Math.random() * alienImgArray.length);
    return alienImgArray[randomIndex]; // e.g. "alien-cyan"
}

function shoot(e) {
    if (e.code === "Space") {
        if (gameOver) {
            resetGame();
            return;
        }

        // shoot bullet
        let bullet = {
            x: ship.x + shipWidth * 15 / 32,
            y: ship.y,
            width: tileSize / 8,
            height: tileSize / 2,
            used: false
        };
        bulletArray.push(bullet);
    }
}

function resetGame() {
    score = 0;
    gameOver = false;

    // reset ship
    ship.x = shipX;
    ship.y = shipY;

    // reset aliens
    alienColumns = 3;
    alienRows = 2;
    alienVelocityX = 1;
    alienArray = [];
    createAliens();

    // reset bullets
    bulletArray = [];
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}
