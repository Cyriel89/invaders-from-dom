import type { Bullet } from "./models/bullet.model";
import type { Enemy } from "./models/enemy.model";
import type { Player } from "./models/player.model";

const canvas: HTMLCanvasElement = document.getElementById("game-room") as HTMLCanvasElement;
const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
const player: Player = { 
  x: (canvas.width / 2) - 10, 
  y: canvas.height - 20, 
  w: 55, 
  h: 40,  
  speed: 5,
  life: 3
};
const backgroundImage: HTMLImageElement = new Image();
const playerShip: HTMLImageElement = new Image();
const enemyShip: HTMLImageElement = new Image();
const playerBulletImage: HTMLImageElement = new Image();
const enemyBulletImage: HTMLImageElement = new Image();
const playerLife: HTMLImageElement = new Image();
const backgroundSpeed = 0.5;
const fireDelay: number = 500;
const enemySpawnDelay: number = 5000;
let score: number = 0;
let bullets: Bullet[] = [];
let enemies: Enemy[] = [];
let isMovingLeft: boolean = false;
let isMovingRight: boolean = false;
let isShooting: boolean = false;
let lastShotTime: number = 0;
let lastEnemySpawn: number = 0;
let isGameOver: boolean = false;
let backgroundY = 0;
backgroundImage.src = 'assets/Background/Starfields/Starfield08.png';
playerShip.src = 'assets/playerShip1_red.png';
enemyShip.src = 'assets/playerShip3_green.png';
playerBulletImage.src = 'assets/Lasers/laserBlue01.png';
enemyBulletImage.src = 'assets/Lasers/laserRed01.png';
playerLife.src = 'assets/UI/playerLife1_red.png';

document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') isMovingLeft = true;
  if (event.key === 'ArrowRight') isMovingRight = true;
  if (event.key === 'ArrowUp') isShooting = true;
});
document.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft') {
    isMovingLeft = false;
  }
  if (event.key === 'ArrowRight') {
    isMovingRight = false;
  }
  if (event.key === 'ArrowUp') {
    isShooting = false;
  }
});

function onDrawLife(ctx: CanvasRenderingContext2D): void {
  let offset: number = 0;
  for (let i = 0; i < player.life; i++) {
    ctx.drawImage(playerLife, (canvas.width - 60) - offset, 20);
    offset +=40;
  }
}

function onDrawScore(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.font = '20px Arial';
  ctx.fillText('Score: ' + score, 10, 30);
}

function onDrawGameOver(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'; 
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  ctx.font = '40px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
  ctx.font = '20px Arial';
  ctx.fillText('Score final : ' + score, canvas.width / 2, (canvas.height / 2) + 40);
  ctx.fillText('Appuie sur F5 pour rejouer', canvas.width / 2, (canvas.height / 2) + 80);
}

function onDrawBackground(ctx: CanvasRenderingContext2D): void {
  backgroundY += backgroundSpeed;
  if (backgroundY >= canvas.height) {
    backgroundY = 0;
  }
  ctx.drawImage(backgroundImage, 0, backgroundY, canvas.width, canvas.height);
  ctx.drawImage(backgroundImage, 0, backgroundY - canvas.height, canvas.width, canvas.height);
}

function onCheckCollision(): void {
  bullets.forEach(bullet => {
    if (!bullet.isEnemy) {
      enemies.forEach(enemy => {
        if (isColliding(bullet, enemy)) {
          enemies.splice(enemies.indexOf(enemy), 1);
          bullets.splice(bullets.indexOf(bullet), 1);
          score += 10;
        }
      });
    } else if (bullet.isEnemy) {
      if (isColliding(bullet, player)) {
        player.life--;
        bullets.splice(bullets.indexOf(bullet), 1);
        if (player.life <= 0) isGameOver = true;
      }
    }
  });
  enemies.forEach(enemy => {
    if (isColliding(enemy, player)) {
      player.life--;
      enemies.splice(enemies.indexOf(enemy), 1);
      if (player.life <= 0) isGameOver = true;
    }
  });
}

function isColliding(obj1: any, obj2: any): boolean {
  return (
    obj1.x < obj2.x + obj2.w &&
    obj1.x + obj1.w > obj2.x &&
    obj1.y < obj2.y + obj2.h &&
    obj1.y + obj1.h > obj2.y
  );
}

function createBullet(x: number, y: number, isEnemy: boolean): void {
  bullets.push({
    x: x,
    y: y,
    w: 10,
    h: 30,
    velocityY: isEnemy ? -2 : 2, 
    isEnemy: isEnemy
  });
}

function onFiringEnemy(enemy: Enemy): void {
  enemy.fireTimer--;

  if (enemy.fireTimer <= 0) {
    createBullet(enemy.x + (enemy.w / 2) - 5, enemy.y + enemy.h, true);
    enemy.fireTimer = enemy.fireRate;
  }
}

function onMovingEnemy(ctx: CanvasRenderingContext2D): void {
  enemies.forEach(enemy => {
    enemy.y += enemy.speed;
    onFiringEnemy(enemy);
    onDrawEnemy(ctx, enemy);
  });
  enemies = enemies.filter(e => e.y < canvas.height);
}

function onDrawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy): void {
  ctx.save();
  const centerX = enemy.x + (enemy.w / 2);
  const centerY = enemy.y + (enemy.h / 2);
  ctx.translate(centerX, centerY);
  ctx.rotate(Math.PI);
  ctx.drawImage(enemyShip, -enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h);
  ctx.restore();
}

function onSetupEnemy(): void {
  let enemy: Enemy = { 
    x: Math.random() * (canvas.width - 40), 
    y: -50, 
    w: 55, 
    h: 40, 
    speed: 1, 
    fireTimer: 60, 
    fireRate: 120, 
  };
  enemies.push(enemy);
}

function onFiring(ctx: CanvasRenderingContext2D): void {
  bullets.forEach(bullet => {
    bullet.y -= bullet.velocityY;
    if (bullet.isEnemy){
      ctx.save()
      const centerX = bullet.x + (bullet.w / 2);
      const centerY = bullet.y + (bullet.h / 2);
      ctx.translate(centerX, centerY);
      ctx.rotate(Math.PI);
      ctx.drawImage(enemyBulletImage, -bullet.w / 2, -bullet.h / 2, bullet.w, bullet.h);
      ctx.restore();
    } else {
      ctx.drawImage(playerBulletImage, bullet.x, bullet.y - bullet.h, bullet.w, bullet.h);
    }
  });
  bullets = bullets.filter(b => b.y > -20 && b.y < canvas.height + 20);
}

function onSetupBullet(): void {
  createBullet(player.x + (player.w / 2) - 5, player.y - player.h, false);
}

function onLeftMove(): void {
  if (isMovingLeft && player.x > 20) {
    player.x -= player.speed;
  }
}

function onRightMove(): void {
  if (isMovingRight && player.x < (canvas.width - player.w - 20)) {
    player.x += player.speed;
  }
}

function onDrawPlayer(ctx: CanvasRenderingContext2D): void {
  ctx.drawImage(playerShip, player.x, player.y - player.h, player.w, player.h);
}

function gameLoop(): void {
  if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentTime: number = Date.now();

    onDrawBackground(ctx);

    if (isGameOver) {
      onDrawGameOver(ctx);
      return;
    }

    onLeftMove();
    onRightMove();
    onDrawPlayer(ctx);

    if (isShooting && (currentTime - lastShotTime) > fireDelay) {
      onSetupBullet();
      lastShotTime = currentTime;
    }
    if (currentTime - lastEnemySpawn > enemySpawnDelay) {
      onSetupEnemy();
      lastEnemySpawn = currentTime
    }

    onMovingEnemy(ctx);
    onFiring(ctx);
    onCheckCollision();

    onDrawScore(ctx);
    onDrawLife(ctx);

    requestAnimationFrame(gameLoop);
  }

gameLoop()