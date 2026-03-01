import React, { useState, useEffect, useRef, useCallback } from 'react';
import Button from './Button';

// Configuration du monde
const WORLD_WIDTH = 15;
const WORLD_HEIGHT = 10;
const TILE_SIZE = 32; // px

type BlockType = 'GRASS' | 'DIRT' | 'STONE' | 'TREE' | 'BEDROCK' | 'WATER' | 'PAPER_ORE';

interface Player {
  x: number;
  y: number;
}

const PaperCraftGame: React.FC = () => {
  const [player, setPlayer] = useState<Player>({ x: 7, y: 5 });
  const [world, setWorld] = useState<BlockType[][]>([]);
  const [inventory, setInventory] = useState({
    wood: 0,
    stone: 0,
    paper: 0,
    accordions: 0,
  });
  const [toolLevel, setToolLevel] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);

  // Initialisation du monde
  useEffect(() => {
    const newWorld: BlockType[][] = [];
    for (let y = 0; y < WORLD_HEIGHT; y++) {
      const row: BlockType[] = [];
      for (let x = 0; x < WORLD_WIDTH; x++) {
        // Génération simple
        const rand = Math.random();
        if (x === 0 || x === WORLD_WIDTH - 1 || y === 0 || y === WORLD_HEIGHT - 1) {
          row.push('BEDROCK'); // Murs
        } else if (rand < 0.1) {
          row.push('TREE');
        } else if (rand < 0.2) {
          row.push('STONE');
        } else if (rand < 0.25) {
          row.push('PAPER_ORE');
        } else if (rand < 0.3) {
          row.push('WATER');
        } else {
          row.push('GRASS');
        }
      }
      newWorld.push(row);
    }
    // Dégager la zone de départ
    newWorld[5][7] = 'GRASS';
    setWorld(newWorld);
    setGameStarted(true);
  }, []);

  // Gestion des déplacements
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!gameStarted) return;

    setPlayer((prev) => {
      let newX = prev.x;
      let newY = prev.y;

      if (e.key === 'ArrowUp' || e.key === 'z' || e.key === 'w') newY--;
      if (e.key === 'ArrowDown' || e.key === 's') newY++;
      if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'a') newX--;
      if (e.key === 'ArrowRight' || e.key === 'd') newX++;

      // Collision simple (On ne peut pas marcher sur l'eau ou Bedrock ou Arbres/Pierre)
      // On décide ici que le joueur peut marcher sur GRASS et DIRT. Le reste bloque.
      const targetBlock = world[newY]?.[newX];
      const isWalkable = targetBlock === 'GRASS' || targetBlock === 'DIRT' || targetBlock === 'PAPER_ORE'; // On peut marcher sur le minerai mais pas l'arbre

      if (isWalkable) {
        return { x: newX, y: newY };
      }
      return prev;
    });
  }, [world, gameStarted]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Action de miner (Clic sur une case)
  const handleTileClick = (x: number, y: number) => {
    // Vérifier la distance (portée de 1.5 cases)
    const dist = Math.sqrt(Math.pow(x - player.x, 2) + Math.pow(y - player.y, 2));
    if (dist > 1.5) return;

    const block = world[y][x];
    if (block === 'GRASS' || block === 'DIRT' || block === 'BEDROCK' || block === 'WATER') return;

    // Logique de récolte
    const newWorld = [...world];
    newWorld[y] = [...newWorld[y]];

    if (block === 'TREE') {
      setInventory(prev => ({ ...prev, wood: prev.wood + toolLevel }));
      newWorld[y][x] = 'GRASS';
    } else if (block === 'STONE') {
      if (toolLevel >= 1) {
        setInventory(prev => ({ ...prev, stone: prev.stone + 1 }));
        newWorld[y][x] = 'DIRT';
      }
    } else if (block === 'PAPER_ORE') {
      if (toolLevel >= 2) { // Il faut une meilleure pioche pour le papier brut
         setInventory(prev => ({ ...prev, paper: prev.paper + 2 }));
         newWorld[y][x] = 'DIRT';
      } else {
         alert("Il vous faut une Pioche Niveau 2 pour miner le Papier Brut !");
         return;
      }
    }

    setWorld(newWorld);
  };

  // Crafting logic
  const craftPaper = () => {
    if (inventory.wood >= 3) {
      setInventory(prev => ({ ...prev, wood: prev.wood - 3, paper: prev.paper + 1 }));
    }
  };

  const craftAccordion = () => {
    if (inventory.paper >= 5 && inventory.stone >= 2) {
      setInventory(prev => ({ ...prev, paper: prev.paper - 5, stone: prev.stone - 2, accordions: prev.accordions + 1 }));
    }
  };

  const upgradeTool = () => {
    if (inventory.accordions >= 1) {
      setInventory(prev => ({ ...prev, accordions: prev.accordions - 1 }));
      setToolLevel(prev => prev + 1);
    }
  };

  // Rendering Helpers
  const getTileColor = (type: BlockType) => {
    switch (type) {
      case 'GRASS': return '#4ade80'; // Green
      case 'DIRT': return '#854d0e'; // Brown
      case 'STONE': return '#94a3b8'; // Grey
      case 'TREE': return '#166534'; // Dark Green
      case 'BEDROCK': return '#1e293b'; // Dark Grey
      case 'WATER': return '#38bdf8'; // Blue
      case 'PAPER_ORE': return '#fef08a'; // Yellowish White
      default: return '#000';
    }
  };

  const getTileEmoji = (type: BlockType) => {
    switch (type) {
      case 'TREE': return '🌳';
      case 'STONE': return '🪨';
      case 'PAPER_ORE': return '📄';
      case 'WATER': return '💧';
      case 'BEDROCK': return '⬛';
      default: return '';
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto font-mono text-sm">
      
      {/* Game Viewport */}
      <div 
        className="relative bg-black border-4 border-gray-700 shadow-2xl mb-4 overflow-hidden select-none"
        style={{ width: WORLD_WIDTH * TILE_SIZE, height: WORLD_HEIGHT * TILE_SIZE }}
      >
        {world.map((row, y) => (
          row.map((block, x) => (
            <div
              key={`${x}-${y}`}
              onClick={() => handleTileClick(x, y)}
              className="absolute flex items-center justify-center cursor-pointer hover:brightness-110 transition-all duration-75"
              style={{
                left: x * TILE_SIZE,
                top: y * TILE_SIZE,
                width: TILE_SIZE,
                height: TILE_SIZE,
                backgroundColor: getTileColor(block),
                border: '1px solid rgba(0,0,0,0.1)'
              }}
            >
              <span className="text-lg leading-none select-none pointer-events-none">{getTileEmoji(block)}</span>
            </div>
          ))
        ))}

        {/* Player */}
        <div 
          className="absolute flex items-center justify-center transition-all duration-200"
          style={{
            left: player.x * TILE_SIZE,
            top: player.y * TILE_SIZE,
            width: TILE_SIZE,
            height: TILE_SIZE,
            zIndex: 10
          }}
        >
          <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg animate-bounce flex items-center justify-center text-xs text-white font-bold">
            P
          </div>
        </div>
      </div>

      {/* Controls Info */}
      <div className="text-xs text-gray-500 mb-4 flex gap-4">
        <span>⬆️⬇️⬅️➡️ : Se Déplacer</span>
        <span>🖱️ Clic : Miner (Portée 1 case)</span>
      </div>

      {/* Inventory & Crafting UI (Minecraft Style) */}
      <div className="w-full bg-[#c6c6c6] border-4 border-t-white border-l-white border-b-[#555] border-r-[#555] p-2 shadow-lg">
        <div className="flex justify-between items-center mb-2 px-2 border-b border-[#777] pb-1">
          <span className="font-bold text-[#333]">Inventaire</span>
          <span className="font-bold text-purple-700">Outil Niv: {toolLevel}</span>
        </div>
        
        <div className="flex justify-around mb-4">
           <div className="flex flex-col items-center bg-[#8b8b8b] p-2 border-2 border-[#373737] border-b-white border-r-white w-16">
             <span className="text-xl">🪵</span>
             <span className="text-white font-bold">{inventory.wood}</span>
           </div>
           <div className="flex flex-col items-center bg-[#8b8b8b] p-2 border-2 border-[#373737] border-b-white border-r-white w-16">
             <span className="text-xl">🪨</span>
             <span className="text-white font-bold">{inventory.stone}</span>
           </div>
           <div className="flex flex-col items-center bg-[#8b8b8b] p-2 border-2 border-[#373737] border-b-white border-r-white w-16">
             <span className="text-xl">📄</span>
             <span className="text-white font-bold">{inventory.paper}</span>
           </div>
           <div className="flex flex-col items-center bg-[#8b8b8b] p-2 border-2 border-[#373737] border-b-white border-r-white w-16">
             <span className="text-xl">🎹</span>
             <span className="text-white font-bold">{inventory.accordions}</span>
           </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
           <Button 
             onClick={craftPaper} 
             disabled={inventory.wood < 3}
             size="sm"
             className={`text-[10px] font-bold ${inventory.wood < 3 ? 'opacity-50' : ''}`}
           >
             Craft Papier (3 Bois)
           </Button>
           <Button 
             onClick={craftAccordion} 
             disabled={inventory.paper < 5 || inventory.stone < 2}
             size="sm"
             className={`text-[10px] font-bold ${inventory.paper < 5 || inventory.stone < 2 ? 'opacity-50' : ''}`}
           >
             Craft Accordéon (5 Pap + 2 Pie)
           </Button>
           <Button 
             onClick={upgradeTool} 
             disabled={inventory.accordions < 1}
             size="sm"
             className={`text-[10px] font-bold bg-purple-600 text-white ${inventory.accordions < 1 ? 'opacity-50' : ''}`}
           >
             Up Pioche (1 Acc)
           </Button>
        </div>
      </div>

    </div>
  );
};

export default PaperCraftGame;