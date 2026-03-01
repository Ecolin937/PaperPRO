import React, { useState, useEffect, useRef, useCallback } from 'react';
import Button from './Button';

const GRID_SIZE = 20;
const CELL_SIZE = 15; // px

interface SnakeGameProps {}

const SnakeGame: React.FC<SnakeGameProps> = () => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const gameIntervalRef = useRef<number | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));
    setFood(newFood);
  }, [snake]);

  const startGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    setGameOver(false);
    setScore(0);
    setGameStarted(true);
    generateFood(); // Generate initial food
  }, [generateFood]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      if (gameIntervalRef.current) {
        clearInterval(gameIntervalRef.current);
      }
      gameIntervalRef.current = window.setInterval(moveSnake, 150);
      return () => {
        if (gameIntervalRef.current) {
          clearInterval(gameIntervalRef.current);
        }
      };
    }
  }, [gameStarted, gameOver, snake, direction, food]); 

  const moveSnake = useCallback(() => {
    setSnake((prevSnake) => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };

      switch (direction) {
        case 'UP':
          head.y--;
          break;
        case 'DOWN':
          head.y++;
          break;
        case 'LEFT':
          head.x--;
          break;
        case 'RIGHT':
          head.x++;
          break;
      }

      // Check for collisions with walls or self
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE ||
        newSnake.some((segment) => segment.x === head.x && segment.y === head.y)
      ) {
        setGameOver(true);
        if (gameIntervalRef.current) {
          clearInterval(gameIntervalRef.current);
        }
        return prevSnake; 
      }

      newSnake.unshift(head); 

      // Check for food collision
      if (head.x === food.x && head.y === food.y) {
        setScore((prevScore) => prevScore + 1);
        generateFood();
      } else {
        newSnake.pop(); 
      }

      return newSnake;
    });
  }, [direction, food, generateFood]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!gameStarted || gameOver) return;

    switch (e.key) {
      case 'ArrowUp':
        if (direction !== 'DOWN') setDirection('UP');
        break;
      case 'ArrowDown':
        if (direction !== 'UP') setDirection('DOWN');
        break;
      case 'ArrowLeft':
        if (direction !== 'RIGHT') setDirection('LEFT');
        break;
      case 'ArrowRight':
        if (direction !== 'LEFT') setDirection('RIGHT');
        break;
    }
  }, [gameStarted, gameOver, direction]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);


  return (
    <div className="flex flex-col items-center p-4">
      {!gameStarted && (
        <Button onClick={startGame} className="py-3 px-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-green-600 hover:bg-green-500 text-white font-mono font-black uppercase tracking-wide mb-4 border-2 border-black rounded-none">
          Démarrer Snake Block
        </Button>
      )}
      {gameStarted && (
        <>
          <div className="text-xl font-bold text-gray-700 mb-4 font-mono">XP: <span className="text-green-600">{score}</span></div>
          <div
            className="relative border-4 border-black bg-[#58D68D]" // Fond couleur herbe Minecraft
            style={{ 
                width: GRID_SIZE * CELL_SIZE + 8, 
                height: GRID_SIZE * CELL_SIZE + 8,
                imageRendering: 'pixelated'
            }}
          >
            {/* Texture de grille subtile pour effet bloc */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px` }}></div>

            {snake.map((segment, index) => (
              <div
                key={index}
                className={`absolute border border-black ${index === 0 ? 'bg-black' : 'bg-[#2E7D32]'}`} // Serpent Vert foncé / Noir
                style={{
                  left: segment.x * CELL_SIZE,
                  top: segment.y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                }}
              ></div>
            ))}
            <div
              className="absolute bg-red-600 border border-black" // Pomme rouge cubique
              style={{
                left: food.x * CELL_SIZE,
                top: food.y * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
              }}
            ></div>
            {gameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white font-mono">
                <span className="text-4xl mb-4 text-red-500 font-black tracking-tighter drop-shadow-[2px_2px_0px_rgba(255,255,255,0.5)]">GAME OVER</span>
                <Button onClick={startGame} className="py-2 px-6 shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] bg-gray-700 hover:bg-gray-600 border-2 border-white rounded-none">
                  Respawn
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default SnakeGame;