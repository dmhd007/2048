import React, { useState, useEffect } from "react";
import "./App.css";

const GRID_SIZE = 4;

const App: React.FC = () => {
  const [grid, setGrid] = useState<number[][]>(generateEmptyGrid());
  const [score, setScore] = useState(0);

  useEffect(() => {
    addRandomTile(grid);
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        handleMove(e.key);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [grid]);

  function generateEmptyGrid() {
    return Array.from({ length: GRID_SIZE }, () =>
      Array(GRID_SIZE).fill(0)
    );
  }

  function addRandomTile(grid: number[][]) {
    const emptyPositions: [number, number][] = [];
    grid.forEach((row, r) =>
      row.forEach((val, c) => {
        if (val === 0) emptyPositions.push([r, c]);
      })
    );

    if (emptyPositions.length === 0) return;

    const [r, c] = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    const newValue = Math.random() < 0.9 ? 2 : 4;
    const newGrid = grid.map((row) => [...row]);
    newGrid[r][c] = newValue;
    setGrid(newGrid);
  }

  function slideAndCombine(row: number[]) {
    const newRow = row.filter((v) => v !== 0); // remove zeros
    for (let i = 0; i < newRow.length - 1; i++) {
      if (newRow[i] === newRow[i + 1]) {
        newRow[i] *= 2;
        setScore((prev) => prev + newRow[i]);
        newRow[i + 1] = 0;
      }
    }
    return [...newRow.filter((v) => v !== 0), ...Array(row.length - newRow.filter((v) => v !== 0).length).fill(0)];
  }

  function rotateGrid(grid: number[][]) {
    return grid[0].map((_, i) => grid.map((row) => row[i])).map(row => row.reverse());
  }

  function handleMove(direction: string) {
    let rotated = grid.map((row) => [...row]);
    let moved = false;

    if (direction === "ArrowUp") rotated = rotateGrid(rotateGrid(rotateGrid(grid)));
    if (direction === "ArrowRight") rotated = rotateGrid(rotateGrid(grid));
    if (direction === "ArrowDown") rotated = rotateGrid(grid);

    const newGrid = rotated.map((row) => {
      const newRow = slideAndCombine(row);
      if (!moved && !newRow.every((v, i) => v === row[i])) moved = true;
      return newRow;
    });

    // Rotate back to original orientation
    let finalGrid = newGrid;
    if (direction === "ArrowUp") finalGrid = rotateGrid(newGrid);
    if (direction === "ArrowRight") finalGrid = rotateGrid(rotateGrid(newGrid));
    if (direction === "ArrowDown") finalGrid = rotateGrid(rotateGrid(rotateGrid(newGrid)));

    if (moved) {
      setGrid(finalGrid);
      addRandomTile(finalGrid);
    }
  }

  const resetGame = () => {
    setGrid(generateEmptyGrid());
    setScore(0);
    addRandomTile(generateEmptyGrid());
  };

  return (
    <div className="container">
      <h1>2048 Game</h1>
      <div className="score">Score: {score}</div>
      <div className="grid">
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <div key={`${r}-${c}`} className={`cell cell-${cell}`}>
              {cell !== 0 ? cell : ""}
            </div>
          ))
        )}
      </div>
      <div style={{margin:'1rem 0'}}>use ⬅️⬆️➡️⬇️ keys</div>
      <button className="restart" onClick={resetGame}>
        Restart
      </button>
    </div>
  );
};

export default App;
