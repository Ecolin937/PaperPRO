import React, { useState, useEffect, useRef, useCallback } from 'react';
import Button from './Button';

const INITIAL_WIDTH = 200; // Largeur de base en px
const MOVE_SPEED_BASE = 3;
const BOX_HEIGHT = 40;

// Thèmes selon le score (Hauteur)
const THEMES = [
  { score: 0, color: '#58D68D', border: '#2E7D32', name: 'Herbe' }, // Grass
  { score: 5, color: '#8b5a2b', border: '#5d3a1a', name: 'Terre' }, // Dirt
  { score: 10, color: '#A1887F', border: '#5D4037', name: 'Bois' }, // Wood
  { score: 15, color: '#9E9E9E', border: '#616161', name: 'Pierre' }, // Stone
  { score: 20, color: '#607D8B', border: '#455A64', name: 'Bedrock' }, 
  { score: 30, color: '#29B6F6', border: '#0288D1', name: 'Diamant' },
  { score: 50, color: '#E040FB', border: '#AA00FF', name: 'Obsidienne' },
];

interface Block {
  id: number;
  width: number;
  left: number;
  theme: typeof THEMES[0];
}

const PaperTowerGame: React.FC = () => {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAMEOVER'>('START');
  const [score, setScore] = useState(0);
  const [stack, setStack] = useState<Block[]>([]);
  const [currentBlock, setCurrentBlock] = useState<{ width: number; left: number; direction: 1 | -1 }>({ 
    width: INITIAL_WIDTH, 
    left: 0, 
    direction: 1 
  });
  
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);
  const speedRef = useRef(MOVE_SPEED_BASE);

  const getTheme = (currentScore: number) => {
    return THEMES.slice().reverse().find(t => currentScore >= t.score) || THEMES[0];
  };

  const startGame = () => {
    setScore(0);
    setStack([{ id: 0, width: INITIAL_WIDTH, left: 50, theme: THEMES[0] }]); // Base block centered roughly
    setCurrentBlock({ width: INITIAL_WIDTH, left: 0, direction: 1 });
    setGameState('PLAYING');
    speedRef.current = MOVE_SPEED_BASE;
  };

  const moveBlock = useCallback(() => {
    if (gameState !== 'PLAYING' || !containerRef.current) return;

    setCurrentBlock((prev) => {
      const containerWidth = containerRef.current?.offsetWidth || 300;
      let newLeft = prev.left + (prev.direction * speedRef.current);

      // Bounce logic
      if (newLeft <= 0) {
        newLeft = 0;
        return { ...prev, left: newLeft, direction: 1 };
      } else if (newLeft + prev.width >= containerWidth) {
        newLeft = containerWidth - prev.width;
        return { ...prev, left: newLeft, direction: -1 };
      }
      
      return { ...prev, left: newLeft };
    });

    requestRef.current = requestAnimationFrame(moveBlock);
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(moveBlock);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, moveBlock]);

  const handleAction = () => {
    if (gameState === 'START' || gameState === 'GAMEOVER') {
      startGame();
      return;
    }

    if (gameState === 'PLAYING') {
      placeBlock();
    }
  };

  const placeBlock = () => {
    const prevBlock = stack[stack.length - 1];
    const containerWidth = containerRef.current?.offsetWidth || 300;

    // Calculer le chevauchement
    const currentLeft = currentBlock.left;
    const prevLeft = prevBlock.left;
    const currentRight = currentLeft + currentBlock.width;
    const prevRight = prevLeft + prevBlock.width;

    const overlapLeft = Math.max(currentLeft, prevLeft);
    const overlapRight = Math.min(currentRight, prevRight);
    const overlapWidth = overlapRight - overlapLeft;

    if (overlapWidth <= 0) {
      // Raté !
      setGameState('GAMEOVER');
    } else {
      // Réussi !
      const newScore = score + 1;
      
      // Accélérer légèrement tous les 5 blocs
      if (newScore % 5 === 0) speedRef.current += 0.5;

      const newBlock: Block = {
        id: newScore,
        width: overlapWidth,
        left: overlapLeft,
        theme: getTheme(newScore)
      };

      setStack((prev) => [...prev, newBlock]);
      setScore(newScore);
      setCurrentBlock({
        width: overlapWidth,
        left: 0, // Reset position for next block
        direction: 1
      });
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
      <div className="flex justify-between w-full mb-4 font-mono font-bold text-gray-700 bg-gray-100 p-2 rounded border-2 border-gray-300">
        <span>HAUTEUR: {score}</span>
        <span>BLOC: {getTheme(score).name}</span>
      </div>

      <div 
        ref={containerRef}
        onClick={handleAction}
        className="relative w-full h-[400px] bg-sky-100 border-4 border-gray-800 overflow-hidden cursor-pointer shadow-inner"
        style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          backgroundColor: '#e0f7fa'
        }}
      >
        {/* Nuages décoratifs */}
        <div className="absolute top-10 left-10 text-4xl opacity-50 animate-pulse">☁️</div>
        <div className="absolute top-20 right-20 text-5xl opacity-30 animate-pulse delay-500">☁️</div>

        {/* Message de début/fin */}
        {gameState !== 'PLAYING' && (
          <div className="absolute inset-0 z-20 bg-black/60 flex flex-col items-center justify-center text-white p-4 text-center">
            {gameState === 'GAMEOVER' && <div className="text-4xl mb-2">💥 CRASH!</div>}
            <div className="text-xl font-bold mb-4 font-mono">
              {gameState === 'START' ? 'PAPER TOWER' : `Score Final: ${score}`}
            </div>
            <Button className="bg-green-600 border-2 border-white hover:bg-green-500 font-mono font-black animate-bounce-in">
              {gameState === 'START' ? 'JOUER (Click)' : 'REJOUER'}
            </Button>
          </div>
        )}

        {/* La pile de blocs (Visualisation qui défile vers le bas si trop haut) */}
        <div 
          className="absolute bottom-0 w-full transition-transform duration-300 ease-out"
          style={{ 
            transform: `translateY(${Math.max(0, (stack.length - 8) * BOX_HEIGHT)}px)` 
          }}
        >
          {stack.map((block) => (
            <div
              key={block.id}
              className="absolute transition-none"
              style={{
                bottom: block.id * BOX_HEIGHT,
                left: block.left,
                width: block.width,
                height: BOX_HEIGHT,
                backgroundColor: block.theme.color,
                border: `3px solid ${block.theme.border}`,
                boxShadow: 'inset 2px 2px 0px rgba(255,255,255,0.3), inset -2px -2px 0px rgba(0,0,0,0.2)'
              }}
            />
          ))}

          {/* Le bloc qui bouge */}
          {gameState === 'PLAYING' && (
            <div
              className="absolute transition-none"
              style={{
                bottom: stack.length * BOX_HEIGHT,
                left: currentBlock.left,
                width: currentBlock.width,
                height: BOX_HEIGHT,
                backgroundColor: getTheme(score).color,
                border: `3px solid ${getTheme(score).border}`,
                boxShadow: 'inset 2px 2px 0px rgba(255,255,255,0.3), inset -2px -2px 0px rgba(0,0,0,0.2)'
              }}
            />
          )}
        </div>
      </div>
      
      <p className="mt-4 text-xs text-gray-500 font-mono text-center">
        Cliquez ou tapez pour empiler. Si ça dépasse, ça coupe !
      </p>
    </div>
  );
};

export default PaperTowerGame;