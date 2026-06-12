import React, { useRef, useEffect, useState } from 'react';
import { Theme } from '../types';
import { PixelPet } from './PixelPet';
import { Heart } from 'lucide-react';

interface MiniGameProps {
  theme: Theme;
  onScore: (score: number) => void;
  onGameOver: (finalScore: number) => void;
  gameType: 'snake' | 'pong' | 'trex';
  isPaused?: boolean;
  petType?: string;
}

const SnakeGame: React.FC<{theme: Theme, onScore: (s: number) => void, onGameOver: (s: number) => void, isPaused?: boolean, petType?: string}> = ({ theme, onScore, onGameOver, isPaused, petType }) => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef(0);
  const directionQueueRef = useRef<{x: number, y: number}[]>([]);
  const currentDirectionRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      if (directionQueueRef.current.length > 0) {
        currentDirectionRef.current = directionQueueRef.current.shift()!;
      }
      const dir = currentDirectionRef.current;
      
      if (dir.x === 0 && dir.y === 0) return;
      
      const newSnake = [...snake];
      const head = { x: newSnake[0].x + dir.x, y: newSnake[0].y + dir.y };
      newSnake.unshift(head);
      
      if (head.x === food.x && head.y === food.y) {
        const newScore = scoreRef.current + 10;
        scoreRef.current = newScore;
        setScore(newScore);
        onScore(newScore);
        
        if (newScore >= 100) {
          onGameOver(newScore);
          return;
        }
        
        setFood({ x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) });
      } else {
        newSnake.pop();
      }
      
      if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20 || newSnake.slice(1).some(s => s.x === head.x && s.y === head.y)) {
        if (lives > 1) {
          setLives(l => l - 1);
          setSnake([{ x: 10, y: 10 }]);
          currentDirectionRef.current = { x: 0, y: 0 };
          directionQueueRef.current = [];
        } else {
          setLives(0);
          onGameOver(scoreRef.current);
        }
        return;
      }
      setSnake(newSnake);
    }, 180); // Slower speed
    return () => clearInterval(interval);
  }, [snake, food, onScore, onGameOver, isPaused, lives]);

  const getFoodEmoji = () => {
    if (petType === 'pixel-cat') return '🐟';
    if (petType === 'pixel-rabbit') return '🥕';
    return '🦴';
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-black/10 relative"
      ref={containerRef}
      onKeyDown={(e) => {
        if (isPaused) return;
        
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
          e.preventDefault();
        }

        const lastDir = directionQueueRef.current.length > 0 
          ? directionQueueRef.current[directionQueueRef.current.length - 1] 
          : currentDirectionRef.current;
          
        if ((e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') && lastDir.y === 0) {
          directionQueueRef.current.push({ x: 0, y: -1 });
        }
        if ((e.key === 'ArrowDown' || e.key.toLowerCase() === 's') && lastDir.y === 0) {
          directionQueueRef.current.push({ x: 0, y: 1 });
        }
        if ((e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') && lastDir.x === 0) {
          directionQueueRef.current.push({ x: -1, y: 0 });
        }
        if ((e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') && lastDir.x === 0) {
          directionQueueRef.current.push({ x: 1, y: 0 });
        }
      }} tabIndex={0}
    >
      {/* Lives */}
      <div className="absolute top-2 right-2 flex gap-1 z-10">
        {Array.from({ length: lives }).map((_, i) => <Heart key={i} size={16} fill="#ef4444" className="text-red-500" />)}
      </div>

      <div className="grid grid-cols-20 gap-px bg-black/20 p-1 rounded-lg w-full max-w-[320px] aspect-square" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}>
        {Array.from({ length: 400 }).map((_, i) => {
          const x = i % 20;
          const y = Math.floor(i / 20);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;
          
          let content = null;
          if (isHead) {
            let rotation = 0;
            const dir = currentDirectionRef.current;
            if (dir.x === 1) rotation = 90;
            else if (dir.x === -1) rotation = -90;
            else if (dir.y === 1) rotation = 180;
            else if (dir.y === -1) rotation = 0;

            content = (
              <div 
                className="absolute inset-0 flex items-center justify-center z-10 transition-transform duration-100"
                style={{ transform: `rotate(${rotation}deg)` }}
              >
                <PixelPet type={petType || 'pixel-dog'} size={0.75} />
              </div>
            );
          } else if (isFood) {
            content = <div className="absolute inset-0 flex items-center justify-center text-[10px] animate-bounce z-10">{getFoodEmoji()}</div>;
          }

          return (
            <div key={i} className={`relative rounded-sm ${isHead ? '' : isSnake ? 'bg-green-500/80' : isFood ? '' : 'bg-transparent'}`}>
              {content}
            </div>
          );
        })}
      </div>
      
      {/* Mobile Controls */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2 opacity-50 hover:opacity-100 transition-opacity z-20">
        <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center" onClick={() => {
          if (isPaused) return;
          const lastDir = directionQueueRef.current.length > 0 ? directionQueueRef.current[directionQueueRef.current.length - 1] : currentDirectionRef.current;
          if (lastDir.x === 0) directionQueueRef.current.push({ x: -1, y: 0 });
        }}>←</button>
        <div className="flex flex-col gap-2">
          <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center" onClick={() => {
            if (isPaused) return;
            const lastDir = directionQueueRef.current.length > 0 ? directionQueueRef.current[directionQueueRef.current.length - 1] : currentDirectionRef.current;
            if (lastDir.y === 0) directionQueueRef.current.push({ x: 0, y: -1 });
          }}>↑</button>
          <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center" onClick={() => {
            if (isPaused) return;
            const lastDir = directionQueueRef.current.length > 0 ? directionQueueRef.current[directionQueueRef.current.length - 1] : currentDirectionRef.current;
            if (lastDir.y === 0) directionQueueRef.current.push({ x: 0, y: 1 });
          }}>↓</button>
        </div>
        <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center" onClick={() => {
          if (isPaused) return;
          const lastDir = directionQueueRef.current.length > 0 ? directionQueueRef.current[directionQueueRef.current.length - 1] : currentDirectionRef.current;
          if (lastDir.x === 0) directionQueueRef.current.push({ x: 1, y: 0 });
        }}>→</button>
      </div>
    </div>
  );
};

const PongGame: React.FC<{theme: Theme, onScore: (s: number) => void, onGameOver: (s: number) => void, isPaused?: boolean, petType?: string}> = ({ theme, onScore, onGameOver, isPaused, petType }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const petRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const paddleRef = useRef({ x: 135, y: 420, w: 80, h: 10 });
  const ballRef = useRef({ x: 175, y: 125, dx: 3, dy: -3, radius: 8 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const animate = () => {
      if (isPaused) {
        animId = requestAnimationFrame(animate);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw paddle
      ctx.fillStyle = theme.PRIMARY;
      ctx.beginPath();
      ctx.roundRect(paddleRef.current.x, paddleRef.current.y, paddleRef.current.w, paddleRef.current.h, 5);
      ctx.fill();
      
      const ball = ballRef.current;
      // Draw ball (Yarn ball style)
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#fca5a5'; // Light red/pink yarn
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ball.x - 4, ball.y - 2);
      ctx.lineTo(ball.x + 4, ball.y + 2);
      ctx.moveTo(ball.x - 2, ball.y + 3);
      ctx.lineTo(ball.x + 3, ball.y - 3);
      ctx.stroke();

      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall collision
      if (ball.x < ball.radius || ball.x > canvas.width - ball.radius) ball.dx = -ball.dx;
      if (ball.y < ball.radius) ball.dy = -ball.dy;
      
      // Game over or Lose Life
      if (ball.y > canvas.height) {
        if (livesRef.current > 1) {
          livesRef.current -= 1;
          setLives(livesRef.current);
          ball.x = 175;
          ball.y = 125;
          ball.dx = 3;
          ball.dy = -3;
        } else {
          setLives(0);
          onGameOver(scoreRef.current);
          return;
        }
      }

      // Paddle collision
      if (ball.dy > 0 && 
          ball.y + ball.radius > paddleRef.current.y && 
          ball.y - ball.radius < paddleRef.current.y + paddleRef.current.h && 
          ball.x > paddleRef.current.x && 
          ball.x < paddleRef.current.x + paddleRef.current.w) {
        
        ball.dy = -Math.abs(ball.dy) - 0.1; // Speed up slightly
        
        // Add english based on where it hit the paddle
        const hitPoint = (ball.x - (paddleRef.current.x + paddleRef.current.w / 2)) / (paddleRef.current.w / 2);
        ball.dx = hitPoint * 4;
        
        const newScore = scoreRef.current + 10;
        scoreRef.current = newScore;
        setScore(newScore);
        onScore(newScore);
        
        if (newScore >= 100) {
          onGameOver(newScore);
          return;
        }
      }

      // Update Pet Position
      if (petRef.current) {
        // Calculate scale factor since canvas is scaled by CSS
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width / canvas.width;
        const scaleY = rect.height / canvas.height;
        petRef.current.style.transform = `translate(${(paddleRef.current.x + paddleRef.current.w / 2 - 16) * scaleX}px, ${(paddleRef.current.y - 28) * scaleY}px)`;
      }

      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [onScore, onGameOver, theme, isPaused]);

  const handleMove = (clientX: number) => {
    if (isPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    paddleRef.current.x = Math.max(0, Math.min(canvas.width - paddleRef.current.w, x - paddleRef.current.w / 2));
  };

  return (
    <div className="w-full h-full relative" style={{ backgroundColor: theme.CARD_BG }}>
      {/* Lives */}
      <div className="absolute top-2 right-2 flex gap-1 z-10">
        {Array.from({ length: lives }).map((_, i) => <Heart key={i} size={16} fill="#ef4444" className="text-red-500" />)}
      </div>

      <canvas 
        ref={canvasRef} 
        width={350} 
        height={450} 
        className="w-full h-full object-contain touch-none z-0" 
        onMouseMove={(e) => handleMove(e.clientX)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      />

      {/* Pet on Paddle */}
      <div ref={petRef} className="absolute top-0 left-0 pointer-events-none z-10 transition-transform duration-75 ease-linear">
        <PixelPet type={petType || 'pixel-dog'} size={2} />
      </div>
    </div>
  );
};

const TRexGame: React.FC<{theme: Theme, onScore: (s: number) => void, onGameOver: (s: number) => void, isPaused?: boolean, petType?: string}> = ({ theme, onScore, onGameOver, isPaused, petType }) => {
  const [lives, setLives] = useState(3);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  
  const dinoRef = useRef({ y: 0, vy: 0, isJumping: false });
  const cactusRef = useRef({ x: 400, speed: 4 });
  const dinoElRef = useRef<HTMLDivElement>(null);
  const cactusElRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const jump = () => {
    if (!dinoRef.current.isJumping && !isPaused) {
      dinoRef.current.isJumping = true;
      dinoRef.current.vy = 12; // Initial jump velocity
    }
  };

  useEffect(() => {
    let animId: number;
    
    const animate = () => {
      if (isPaused) {
        animId = requestAnimationFrame(animate);
        return;
      }
      
      const containerWidth = containerRef.current?.clientWidth || 400;

      // Update Dino
      if (dinoRef.current.isJumping) {
        dinoRef.current.y += dinoRef.current.vy;
        dinoRef.current.vy -= 0.6; // Gravity
        
        if (dinoRef.current.y <= 0) {
          dinoRef.current.y = 0;
          dinoRef.current.isJumping = false;
          dinoRef.current.vy = 0;
        }
      }
      
      // Update Cactus
      cactusRef.current.x -= cactusRef.current.speed;
      if (cactusRef.current.x < -40) {
        cactusRef.current.x = containerWidth;
        const newScore = scoreRef.current + 10;
        scoreRef.current = newScore;
        onScore(newScore);
        
        if (newScore >= 100) {
          onGameOver(newScore);
          return;
        }
        
        if (newScore % 50 === 0) {
          cactusRef.current.speed = Math.min(cactusRef.current.speed + 0.5, 8);
        }
      }
      
      // Collision detection
      // Dino is at left: 40px, width: ~40px
      // Cactus is at left: cactusRef.current.x, width: ~30px
      const dinoRect = { left: 40, right: 80, bottom: dinoRef.current.y, top: dinoRef.current.y + 40 };
      const cactusRect = { left: cactusRef.current.x, right: cactusRef.current.x + 30, bottom: 0, top: 30 };
      
      if (
        dinoRect.right > cactusRect.left &&
        dinoRect.left < cactusRect.right &&
        dinoRect.bottom < cactusRect.top
      ) {
        if (livesRef.current > 1) {
          livesRef.current -= 1;
          setLives(livesRef.current);
          cactusRef.current.x = containerWidth; // Reset cactus
        } else {
          setLives(0);
          onGameOver(scoreRef.current);
          return; // Stop animation
        }
      }
      
      // Render
      if (dinoElRef.current) {
        dinoElRef.current.style.transform = `translateY(${-dinoRef.current.y}px)`;
      }
      if (cactusElRef.current) {
        cactusElRef.current.style.transform = `translateX(${cactusRef.current.x}px)`;
      }
      
      animId = requestAnimationFrame(animate);
    };
    
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [onScore, onGameOver, isPaused]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden cursor-pointer" style={{ backgroundColor: theme.CARD_BG }} onClick={jump}>
      {/* Lives */}
      <div className="absolute top-2 right-2 flex gap-1 z-10">
        {Array.from({ length: lives }).map((_, i) => <Heart key={i} size={16} fill="#ef4444" className="text-red-500" />)}
      </div>

      {/* Ground */}
      <div className="absolute bottom-10 left-0 right-0 h-0.5 opacity-20" style={{ backgroundColor: theme.TEXT }}></div>
      
      {/* Dino (Pet) */}
      <div ref={dinoElRef} className="absolute left-10 flex items-end justify-center" 
           style={{ bottom: 40 }}>
        <PixelPet type={petType || 'pixel-dog'} size={2.5} isMoving={!isPaused} />
      </div>
      
      {/* Cactus (Soap) */}
      <div ref={cactusElRef} className="absolute flex items-end justify-center" 
           style={{ bottom: 40, left: 0 }}>
        <span className="text-3xl drop-shadow-md">🧼</span>
      </div>
    </div>
  );
};

const MiniGames: React.FC<MiniGameProps> = (props) => {
  switch (props.gameType) {
    case 'snake':
      return <SnakeGame {...props} />;
    case 'pong':
      return <PongGame {...props} />;
    case 'trex':
      return <TRexGame {...props} />;
    default:
      return null;
  }
};

export default MiniGames;
