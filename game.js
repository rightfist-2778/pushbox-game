const levels = [
  [
    "#######",
    "#     #",
    "# P B.#",
    "#     #",
    "#######"
  ],
  [
    "########",
    "#      #",
    "# .B   #",
    "#  P   #",
    "#   B. #",
    "#      #",
    "########"
  ],
  [
    "##########",
    "#        #",
    "#  .B    #",
    "#  # P   #",
    "#    B.  #",
    "#        #",
    "##########"
  ],
  [
    "#########",
    "#       #",
    "# . B   #",
    "#   P   #",
    "#   B . #",
    "#       #",
    "#########"
  ],
  [
    "##########",
    "#        #",
    "# . B    #",
    "#   #    #",
    "# B P B. #",
    "#    #   #",
    "# .      #",
    "##########"
  ],
  [
    "##########",
    "#        #",
    "# . B    #",
    "#   P    #",
    "#    B . #",
    "# . B    #",
    "#        #",
    "##########"
  ],
  [
    "###########",
    "#         #",
    "# . B     #",
    "#   ##    #",
    "# B P  B. #",
    "#    ##   #",
    "# .       #",
    "###########"
  ],
  [
    "############",
    "#          #",
    "# . B      #",
    "#   ###    #",
    "# B   P B. #",
    "#    ###   #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# . B   .  #",
    "#   ### B  #",
    "# B   P    #",
    "#    ###   #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# .  B  .  #",
    "#   ### B  #",
    "# B   P    #",
    "#    ###   #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# .   B .  #",
    "#   ### B  #",
    "# B   P    #",
    "#    ###   #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# . B      #",
    "#   ##     #",
    "# B  P  B. #",
    "#    ##    #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# .   B .  #",
    "#   ##  B  #",
    "# B  P     #",
    "#    ##    #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# . B      #",
    "#   ##  .  #",
    "# B  P B   #",
    "#   ##     #",
    "# .        #",
    "#          #",
    "############"
  ],
  [
    "############",
    "#          #",
    "# .    B.  #",
    "#   ##  B  #",
    "# B  P     #",
    "#    ##    #",
    "# .        #",
    "#          #",
    "############"
  ]
];

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const keyToDirection = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right"
};

const boardEl = document.querySelector("#board");
const messageEl = document.querySelector("#message");
const levelNumberEl = document.querySelector("#levelNumber");
const moveCountEl = document.querySelector("#moveCount");
const pushCountEl = document.querySelector("#pushCount");

let state = null;
let history = [];
let levelIndex = 0;

function loadLevel(index) {
  const rows = levels[index];
  const walls = new Set();
  const goals = new Set();
  const boxes = new Set();
  let player = { x: 0, y: 0 };

  rows.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      const key = positionKey(x, y);
      if (tile === "#") walls.add(key);
      if (tile === "." || tile === "*" || tile === "+") goals.add(key);
      if (tile === "B" || tile === "*") boxes.add(key);
      if (tile === "P" || tile === "+") player = { x, y };
    });
  });

  state = {
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,
    walls,
    goals,
    boxes,
    player,
    moves: 0,
    pushes: 0
  };
  history = [];
  hideMessage();
  render();
}

function positionKey(x, y) {
  return `${x},${y}`;
}

function cloneState() {
  return {
    ...state,
    boxes: new Set(state.boxes),
    player: { ...state.player }
  };
}

function tryMove(directionName) {
  if (!state || isWon()) return;

  const direction = directions[directionName];
  const next = {
    x: state.player.x + direction.x,
    y: state.player.y + direction.y
  };
  const nextKey = positionKey(next.x, next.y);

  if (state.walls.has(nextKey)) return;

  const nextHasBox = state.boxes.has(nextKey);
  if (nextHasBox) {
    const boxTarget = {
      x: next.x + direction.x,
      y: next.y + direction.y
    };
    const boxTargetKey = positionKey(boxTarget.x, boxTarget.y);
    if (state.walls.has(boxTargetKey) || state.boxes.has(boxTargetKey)) return;

    history.push(cloneState());
    state.boxes.delete(nextKey);
    state.boxes.add(boxTargetKey);
    state.player = next;
    state.moves += 1;
    state.pushes += 1;
  } else {
    history.push(cloneState());
    state.player = next;
    state.moves += 1;
  }

  render();
  if (isWon()) showMessage("完成！可以进入下一关");
}

function undo() {
  const previous = history.pop();
  if (!previous) return;
  state = previous;
  hideMessage();
  render();
}

function isWon() {
  return [...state.boxes].every((box) => state.goals.has(box));
}

function render() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = `repeat(${state.width}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${state.height}, 1fr)`;

  for (let y = 0; y < state.height; y += 1) {
    for (let x = 0; x < state.width; x += 1) {
      const key = positionKey(x, y);
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");

      if (state.walls.has(key)) cell.classList.add("wall");
      if (state.goals.has(key)) cell.classList.add("goal");
      if (state.boxes.has(key)) {
        cell.classList.add(state.goals.has(key) ? "box-on-goal" : "box");
      }
      if (state.player.x === x && state.player.y === y) cell.classList.add("player");

      boardEl.appendChild(cell);
    }
  }

  levelNumberEl.textContent = String(levelIndex + 1);
  moveCountEl.textContent = String(state.moves);
  pushCountEl.textContent = String(state.pushes);
}

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.hidden = false;
}

function hideMessage() {
  messageEl.hidden = true;
  messageEl.textContent = "";
}

document.addEventListener("keydown", (event) => {
  const direction = keyToDirection[event.key];
  if (!direction) return;
  event.preventDefault();
  tryMove(direction);
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => tryMove(button.dataset.dir));
});

document.querySelector("#undoMove").addEventListener("click", undo);
document.querySelector("#restartLevel").addEventListener("click", () => loadLevel(levelIndex));
document.querySelector("#prevLevel").addEventListener("click", () => {
  levelIndex = (levelIndex - 1 + levels.length) % levels.length;
  loadLevel(levelIndex);
});
document.querySelector("#nextLevel").addEventListener("click", () => {
  levelIndex = (levelIndex + 1) % levels.length;
  loadLevel(levelIndex);
});

loadLevel(levelIndex);
