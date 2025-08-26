import { useEffect, useState } from "react";
import "./App.css";

const BOARD_SIZE = 20;
import CatMeme from "../src/assets/CatMeme.JPG";

type Position = { x: number; y: number };

function App() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-10">
      <Title />
      <Board />
    </div>
  );
}

const Title = () => {
  return <span className="mb-4 text-xl">10 minutes before 5PM gig cuz eugene is my idol</span>;
};

const Board = () => {
  const [snake, setSnake] = useState<Position[]>([{ x: 0, y: 0 }]);
  const [food, setFood] = useState<Position>({ x: 10, y: 10 });
  // can 4 directions only leave diagonal moves later 0ah
  const [direction, setDirection] = useState<"up" | "down" | "left" | "right">(
    "right"
  );
  const [gameOver, setGameOver] = useState(false);

  // Handle key presses
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && direction !== "down") setDirection("up");
      if (e.key === "ArrowDown" && direction !== "up") setDirection("down");
      if (e.key === "ArrowLeft" && direction !== "right") setDirection("left");
      if (e.key === "ArrowRight" && direction !== "left") setDirection("right");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [direction]);

  // Game loop
  useEffect(() => {
    if (gameOver) return;
    const gameInterval = setInterval(() => {
      moveSnake();
      // tried 200 too laggy feeling
      // 60 and faster too fast
    }, 100);
    return () => clearInterval(gameInterval);
  }, [snake, direction, gameOver]);

  const moveSnake = () => {
    const newSnake = [...snake];
    const head = { ...newSnake[0] };

    if (direction === "up") head.y -= 1;
    if (direction === "down") head.y += 1;
    if (direction === "left") head.x -= 1;
    if (direction === "right") head.x += 1;

    // Check collisions with wall
    if (
      head.x < 0 ||
      head.y < 0 ||
      head.x >= BOARD_SIZE ||
      head.y >= BOARD_SIZE
    ) {
      setGameOver(true);
      return;
    }

    // Check collisions with self
    if (snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
      setGameOver(true);
      return;
    }

    newSnake.unshift(head);

    // Check food
    if (head.x === food.x && head.y === food.y) {
      setFood(randomFoodPosition(newSnake));
      console.log('EAT PROTEIN POWDER BABE')
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  };

  const randomFoodPosition = (snakeBody: Position[]) => {
    let newFood: Position;
    while (true) {
      const x = Math.floor(Math.random() * BOARD_SIZE);
      const y = Math.floor(Math.random() * BOARD_SIZE);
      newFood = { x, y };
      const overlap = snakeBody.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!overlap) break;
    }
    return newFood;
  };

  const restartGame = () => {
    const initialSnake = [{ x: 5, y: 5 }];
    setSnake(initialSnake);
    setFood(randomFoodPosition(initialSnake));
    setDirection("right");
    setGameOver(false);
  };

  return (
    <div className="flex flex-col items-center">
      {gameOver && (
        <div className="mb-4 flex flex-col items-center">
          <h2 className="text-2xl font-bold text-red-600">Game over!</h2>
          <button
            onClick={restartGame}
            className="mt-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            restart 100 times and google will call u and ur mom
          </button>
        </div>
      )}

      {/* 🐱 Cat meme on top */}
      <img
        src={CatMeme}
        alt="cat meme"
        className="mb-4 w-40 h-auto rounded-lg shadow-lg"
      />

      <div
        className="grid border-2 border-stone-800"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 20px)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, 20px)`,
        }}
      >
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, i) => {
          const x = i % BOARD_SIZE;
          const y = Math.floor(i / BOARD_SIZE);

          const isHead = snake[0].x === x && snake[0].y === y;
          const isSnake = snake.some((segment) => segment.x === x && segment.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={i}
              className="w-5 h-5 border border-stone-700 flex items-center justify-center"
            >
              {isHead ? (
                <img
                  src={CatMeme}
                  alt="cat head"
                  className="w-full h-full object-cover rounded-sm"
                />
              ) : isSnake ? (
                <div className="w-full h-full bg-green-500" />
              ) : isFood ? (
                <div className="w-full h-full bg-red-500" />
              ) : null}
            </div>
          );
        })}

      </div>
    </div>
  );
};

export default App;
