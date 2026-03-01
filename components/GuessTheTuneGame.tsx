import React, { useState, useEffect, useCallback } from 'react';
import Button from './Button';

interface PaperPRORiddleGameProps {}

interface Riddle {
  question: string;
  answer: string;
  options: string[];
}

const RIDDLES: Riddle[] = [
  {
    question: "Quel service premium assure une fabrication et une livraison plus rapide de votre accordéon ?",
    answer: "PaperSPEED",
    options: ["PaperSPEED", "PaperPRO MAX", "PaperFAST", "PaperDELIVERY"],
  },
  {
    question: "Quelle catégorie d'accordéons propose des plis profonds pour les basses fréquences ?",
    answer: "Accordéons longueur 9cm!",
    options: ["Accordéons longueur 4cm", "Accordéons longueur 6cm", "Accordéons longueur 9cm!", "Accordéons longueur 12cm!"],
  },
  {
    question: "Quel est le nom de notre modèle classique le plus prestigieux, rehaussé de touches dorées ?",
    answer: "Éclat Royal",
    options: ["Jardin Enchanté", "Maestria Or", "Éclat Royal", "Symphonie d'Or"],
  },
  {
    question: "Combien de 'feuilles' par semaine offre l'abonnement PaperPRO Premium ?",
    answer: "6",
    options: ["3", "6", "9", "12"],
  },
  {
    question: "Quel est le nom de notre entreprise qui fabrique des accordéons en papier ?",
    answer: "PaperPRO",
    options: ["PaperPRO", "FoldCraft", "AccordéonMania", "PliageExpert"],
  },
];

const PaperPRORiddleGame: React.FC<PaperPRORiddleGameProps> = () => {
  const [currentRiddle, setCurrentRiddle] = useState<Riddle | null>(null);
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const initializeGame = useCallback(() => {
    setScore(0);
    setQuestionCount(0);
    setGameOver(false);
    setGameStarted(true);
    pickNewRiddle();
    setFeedback(null);
  }, []);

  const pickNewRiddle = useCallback(() => {
    const availableRiddles = RIDDLES.filter(
      (riddle) => riddle !== currentRiddle // Avoid picking the same riddle consecutively
    );
    if (availableRiddles.length === 0) {
      setGameOver(true);
      return;
    }
    const randomIndex = Math.floor(Math.random() * availableRiddles.length);
    setCurrentRiddle(availableRiddles[randomIndex]);
  }, [currentRiddle]);

  useEffect(() => {
    if (gameStarted && !gameOver && !currentRiddle) {
      pickNewRiddle();
    }
  }, [gameStarted, gameOver, currentRiddle, pickNewRiddle]);

  const handleAnswer = (selectedAnswer: string) => {
    if (!currentRiddle || gameOver || feedback) return;

    if (selectedAnswer === currentRiddle.answer) {
      setScore(prev => prev + 1);
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
    setQuestionCount(prev => prev + 1);

    setTimeout(() => {
      setFeedback(null);
      if (questionCount + 1 >= RIDDLES.length) { // End game after all unique riddles
        setGameOver(true);
      } else {
        pickNewRiddle();
      }
    }, 1500);
  };

  const renderFeedback = () => {
    if (feedback === 'correct') {
      return <div className="text-green-600 font-bold text-lg animate-scale-in">Correct ! 🎉</div>;
    } else if (feedback === 'incorrect') {
      return <div className="text-red-600 font-bold text-lg animate-scale-in">Faux ! La réponse était "{currentRiddle?.answer}" 🙁</div>;
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center p-4 w-full">
      {!gameStarted && (
        <Button onClick={initializeGame} className="py-3 px-6 shadow-md font-black uppercase tracking-wide mb-4">
          Démarrer "Défi PaperPRO"
        </Button>
      )}

      {gameStarted && (
        <>
          <div className="flex justify-between w-full mb-6 text-xl font-bold text-gray-700 bg-gray-50 p-4 rounded-xl">
            <span>Score: <span className="text-indigo-600">{score}</span></span>
            <span>Question: <span className="text-indigo-600">{questionCount + 1}</span>/{RIDDLES.length}</span>
          </div>

          {gameOver ? (
            <div className="py-8 bg-green-50 text-green-700 rounded-2xl border-2 border-green-200 animate-scale-in w-full">
              <span className="text-5xl block mb-4">🏆</span>
              <p className="text-2xl font-black mb-2">Jeu Terminé !</p>
              <p className="text-lg">Votre score final : <span className="font-bold text-green-900">{score}</span> sur {RIDDLES.length}</p>
              <Button onClick={initializeGame} className="mt-6 py-3 px-8 shadow-lg font-black uppercase tracking-wide">
                Rejouer
              </Button>
            </div>
          ) : (
            currentRiddle && (
              <div className="w-full">
                <p className="text-lg font-bold text-gray-800 mb-6 min-h-[50px] flex items-center justify-center p-2">
                  {currentRiddle.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentRiddle.options.map((option, index) => (
                    <Button
                      key={index}
                      onClick={() => handleAnswer(option)}
                      disabled={!!feedback}
                      className="py-3 px-4 shadow-md font-bold uppercase tracking-wide text-sm"
                      variant={feedback ? (option === currentRiddle.answer ? 'primary' : 'secondary') : 'primary'}
                      style={{ 
                        backgroundColor: feedback ? (option === currentRiddle.answer ? '#22c55e' : (feedback === 'incorrect' && option === currentRiddle.answer ? '#22c55e' : '#f87171')) : '',
                        color: feedback ? (option === currentRiddle.answer ? 'white' : (feedback === 'incorrect' && option === currentRiddle.answer ? 'white' : 'white')) : ''
                      }}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
                <div className="mt-6 min-h-[30px] flex items-center justify-center">
                  {renderFeedback()}
                </div>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
};

export default PaperPRORiddleGame;