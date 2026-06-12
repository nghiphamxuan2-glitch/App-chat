import React, { useRef, useEffect, useState } from 'react';
import { Theme } from '../types';

interface RicochetGameProps {
  theme: Theme;
  onScore: (score: number) => void;
  onGameOver: (finalScore: number) => void;
}

const RicochetGame: React.FC<RicochetGameProps> = ({ theme, onScore, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shotsLeft, setShotsLeft] = useState(3);
  const [score, setScore] = useState(0);
  
  const gameData = useRef({
    food: { x: 50, y: 200, dx: 0, dy: 0, radius: 8, active: false },
    pet: { x: 250, y: 50, radius: 20 },
    obstacles: [
      { x: 100, y: 0, w: 20, h: 100 }, // Obstacle 1
      { x: 150, y: 100, w: 100, h: 20 }, // Obstacle 2
      { x: 200, y: 150, w: 20, h: 100 }, // Obstacle 3
    ],
    isAiming: false,
    aimStart: { x: 50, y: 200 },
    aimEnd: { x: 50, y: 200 },
    trajectory: [] as { x: number, y: number }[]
  });
  
  const calculateTrajectory = (startX: number, startY: number, dx: number, dy: number) => {
    const path = [{ x: startX, y: startY }];
    let x = startX;
    let y = startY;
    let vx = dx;
    let vy = dy;
    const radius = 8;

    for (let i = 0; i < 50; i++) {
      x += vx;
      y += vy;

      // Bounce off walls
      if (x + radius > 300 || x - radius < 0) vx = -vx;
      if (y + radius > 250 || y - radius < 0) vy = -vy;

      // Bounce off obstacles
      gameData.current.obstacles.forEach(obs => {
        if (x + radius > obs.x && x - radius < obs.x + obs.w && y + radius > obs.y && y - radius < obs.y + obs.h) {
          if (x < obs.x || x > obs.x + obs.w) vx = -vx;
          else vy = -vy;
        }
      });
      path.push({ x, y });
    }
    return path;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Obstacles
      ctx.fillStyle = '#444';
      gameData.current.obstacles.forEach(obs => ctx.fillRect(obs.x, obs.y, obs.w, obs.h));

      // Draw Pet (Target)
      ctx.beginPath();
      ctx.arc(gameData.current.pet.x, gameData.current.pet.y, gameData.current.pet.radius, 0, Math.PI * 2);
      ctx.fillStyle = theme.PRIMARY;
      ctx.fill();
      ctx.closePath();

      // Draw Aiming Line
      if (gameData.current.isAiming) {
        ctx.beginPath();
        ctx.moveTo(gameData.current.trajectory[0].x, gameData.current.trajectory[0].y);
        gameData.current.trajectory.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.closePath();
      }

      // Draw Snack (Food)
      if (gameData.current.food.active) {
        ctx.save();
        ctx.translate(gameData.current.food.x, gameData.current.food.y);
        ctx.rotate(Date.now() / 100);
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(-gameData.current.food.radius, -gameData.current.food.radius, gameData.current.food.radius * 2, gameData.current.food.radius * 2);
        ctx.restore();

        gameData.current.food.x += gameData.current.food.dx;
        gameData.current.food.y += gameData.current.food.dy;

        // Bounce off walls
        if (gameData.current.food.x + gameData.current.food.radius > canvas.width || gameData.current.food.x - gameData.current.food.radius < 0) gameData.current.food.dx = -gameData.current.food.dx;
        if (gameData.current.food.y + gameData.current.food.radius > canvas.height || gameData.current.food.y - gameData.current.food.radius < 0) gameData.current.food.dy = -gameData.current.food.dy;

        // Collision with Obstacles
        gameData.current.obstacles.forEach(obs => {
          if (gameData.current.food.x + gameData.current.food.radius > obs.x && gameData.current.food.x - gameData.current.food.radius < obs.x + obs.w && gameData.current.food.y + gameData.current.food.radius > obs.y && gameData.current.food.y - gameData.current.food.radius < obs.y + obs.h) {
            if (gameData.current.food.x < obs.x || gameData.current.food.x > obs.x + obs.w) gameData.current.food.dx = -gameData.current.food.dx;
            else gameData.current.food.dy = -gameData.current.food.dy;
          }
        });

        // Collision with Pet
        const dx = gameData.current.food.x - gameData.current.pet.x;
        const dy = gameData.current.food.y - gameData.current.pet.y;
        if (Math.sqrt(dx * dx + dy * dy) < gameData.current.food.radius + gameData.current.pet.radius) {
          gameData.current.food.active = false;
          setTimeout(() => {
            setScore(100);
            onScore(100);
            setGameState('won');
          }, 0);
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [theme, onScore]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (gameState !== 'playing' || gameData.current.food.active) return;
    gameData.current.isAiming = true;
    gameData.current.aimStart = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    gameData.current.aimEnd = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!gameData.current.isAiming) return;
    gameData.current.aimEnd = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    const dx = (gameData.current.aimStart.x - e.nativeEvent.offsetX) / 15;
    const dy = (gameData.current.aimStart.y - e.nativeEvent.offsetY) / 15;
    gameData.current.trajectory = calculateTrajectory(gameData.current.aimStart.x, gameData.current.aimStart.y, dx, dy);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!gameData.current.isAiming) return;
    gameData.current.isAiming = false;
    
    const dx = (gameData.current.aimStart.x - e.nativeEvent.offsetX) / 15;
    const dy = (gameData.current.aimStart.y - e.nativeEvent.offsetY) / 15;
    
    gameData.current.food = { x: gameData.current.aimStart.x, y: gameData.current.aimStart.y, dx, dy, radius: 8, active: true };
    
    setShotsLeft(s => {
      const newShots = s - 1;
      if (newShots === 0 && gameState === 'playing') setGameState('lost');
      return newShots;
    });
  };

  return (
    <div className="relative w-full h-full">
      {gameState === 'playing' && (
        <div className="absolute top-2 left-0 right-0 flex justify-center text-xs font-bold z-10" style={{ color: theme.TEXT }}>
          Shots: {shotsLeft}
        </div>
      )}
      <canvas 
        ref={canvasRef} 
        width={300} 
        height={250} 
        className="w-full h-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
      {gameState !== 'playing' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 text-white font-black text-lg flex-col gap-2">
          {gameState === 'won' ? 'CHIẾN THẮNG!' : 'HẾT LƯỢT!'}
          <button onClick={() => onGameOver(score)} className="px-4 py-1 bg-white text-black rounded-full font-bold text-xs">OK</button>
        </div>
      )}
    </div>
  );
};

export default RicochetGame;
