
let boardSize = 10;
let mineCount = 10;
let board = [];
let gameOver = false;
let losses = JSON.parse(localStorage.getItem('losses')) || 0;
let wins = JSON.parse(localStorage.getItem('wins')) || 0;



const boardElement = document.getElementById('board');

const button10x10 = document.querySelector('.js-10x10-board-button');

const button20x20 = document.querySelector('.js-20x20-board-button');

const monitor = document.querySelector('.js-monitor');

const scoreMonitor = document.querySelector('.js-score-monitor');

const clearScoreButton = document.querySelector('.js-clear-score-button');


button10x10.addEventListener('click', resetGame);
button20x20.addEventListener('click', biggerBoard20x20);
// resetGame();
// biggerBoard();
clearScoreButton.addEventListener('click', clearScore);

scoreMonitor.innerHTML = `wins: ${wins} losses: ${losses}`;

function clearScore() {
  wins = 0;
  losses = 0;
  scoreMonitor.innerHTML = `wins: ${wins} losses: ${losses}`;
  localStorage.setItem('losses', JSON.stringify(losses));
  localStorage.setItem('wins', JSON.stringify(wins));
  monitor.innerHTML = '';
}

function initializeBoard() {
  board = [];
  for (let i = 0; i < boardSize; i++) {
    let row = [];
    for (let j = 0; j < boardSize; j++) {
      row.push({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0
      });
    }
    board.push(row);
  }
  placeMines();
  calculateNeighborMines();
  renderBoard();
}

function placeMines() {
  let minesPlaced = 0;
  while (minesPlaced < mineCount) {
    let row = Math.floor(Math.random() * boardSize);
    let col = Math.floor(Math.random() * boardSize);
    if (!board[row][col].isMine) {
      board[row][col].isMine = true;
      minesPlaced++;
    }
  }
}

function calculateNeighborMines() {
  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      if (board[i][j].isMine) continue;
      let count = 0;
      for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          let ni = i + di;
          let nj = j + dj;
          if (ni >= 0 && ni < boardSize && nj >= 0 && nj < boardSize && board[ni][nj].isMine) {
            count++;
          }
        }
      }
      board[i][j].neighborMines = count;
    }
  }
}

function renderBoard() {
  boardElement.innerHTML = '';
  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      const cell = document.createElement('button');
      cell.className = 'cell';
      if (board[i][j].isRevealed) {
        cell.classList.add('revealed');
        if (board[i][j].isMine) {
          cell.classList.add('mine');
          cell.textContent = '🧨';
        } else if (board[i][j].neighborMines > 0) {
          cell.textContent = board[i][j].neighborMines;
          if (board[i][j].neighborMines === 1) {
            cell.classList.add('neighbor1')
          } else if (board[i][j].neighborMines === 2) {
            cell.classList.add('neighbor2')
          } else if (board[i][j].neighborMines === 3) {
            cell.classList.add('neighbor3')
          } else if (board[i][j].neighborMines === 4) {
            cell.classList.add('neighbor4')
          } else if (board[i][j].neighborMines === 5) {
            cell.classList.add('neighbor5')
          } else if (board[i][j].neighborMines === 6) {
            cell.classList.add('neighbor6')
          } else if (board[i][j].neighborMines === 7) {
            cell.classList.add('neighbor7')
          }
        }
      } else if (board[i][j].isFlagged) {
        cell.classList.add('flag');
        cell.textContent = '🚩';
      }
      cell.addEventListener('click', () => revealCell(i, j));
      cell.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        toggleFlag(i, j);
      });
      boardElement.appendChild(cell);
    }
  }
}

function revealCell(row, col) {
  if (gameOver || board[row][col].isRevealed || board[row][col].isFlagged) return;
  board[row][col].isRevealed = true;
  if (board[row][col].isMine) {
    gameOver = true;
    revealAllMines();
    monitor.innerHTML = 'Game Over🧨';
    losses++;
    scoreMonitor.innerHTML = `wins: ${wins} losses: ${losses}`;
    localStorage.setItem('losses', JSON.stringify(losses));
  } else if (board[row][col].neighborMines === 0) {
    revealNeighbors(row, col);
  }
  checkWin();
  renderBoard();
}

function revealNeighbors(row, col) {
  for (let di = -1; di <= 1; di++) {
    for (let dj = -1; dj <= 1; dj++) {
      let ni = row + di;
      let nj = col + dj;
      if (ni >= 0 && ni < boardSize && nj >= 0 && nj < boardSize && !board[ni][nj].isRevealed) {
        board[ni][nj].isRevealed = true;
        if (board[ni][nj].neighborMines === 0) {
          revealNeighbors(ni, nj);
        }
      }
    }
  }
}

function revealAllMines() {
  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      if (board[i][j].isMine) {
        board[i][j].isRevealed = true;
      }
    }
  }
}

function toggleFlag(row, col) {
  if (gameOver || board[row][col].isRevealed) return;
  board[row][col].isFlagged = !board[row][col].isFlagged;
  renderBoard();
}

function checkWin() {
  let unrevealedCount = 0;
  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      if (!board[i][j].isRevealed && !board[i][j].isMine) {
        unrevealedCount++;
      }
    }
  }
  if (unrevealedCount === 0) {
    gameOver = true;
    monitor.innerHTML = 'You Won🏅';
    wins++;
    localStorage.setItem('wins', JSON.stringify(wins));
    scoreMonitor.innerHTML = `wins: ${wins} losses: ${losses}`;

  }
}

function resetGame() {
  monitor.innerHTML = '';
  if (boardElement.classList.contains('big-board')) {
    boardElement.classList.remove('big-board');
  }
  boardSize = 10;
  mineCount = 10;
  boardElement.classList.add('board');
  gameOver = false;
  initializeBoard();
}

function biggerBoard20x20() {
  monitor.innerHTML = '';
  boardSize = 20;
  mineCount = 50;
  boardElement.classList.add('big-board');
  gameOver = false;
  initializeBoard();
}

initializeBoard();