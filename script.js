
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const message = document.getElementById("message");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");

const nameX = document.getElementById("nameX");
const nameO = document.getElementById("nameO");

const cardX = document.getElementById("cardX");
const cardO = document.getElementById("cardO");

const roundInfo = document.getElementById("roundInfo");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const themeBtn = document.getElementById("themeBtn");

let currentPlayer = "X";
let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let round = 1;
let matchOver = false;

let scores = {
    X: 0,
    O: 0
};

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Player names
function getName(player) {
    const value = player === "X"
        ? nameX.value.trim()
        : nameO.value.trim();

    return value || `Player ${player}`;
}

// Sound effects
function playSound(type) {
    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        const sounds = {
            click: 440,
            win: 700,
            draw: 280
        };

        oscillator.frequency.value = sounds[type] || 440;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(0.15, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audio.currentTime + 0.25
        );

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.25);

        oscillator.onended = () => audio.close();
    } catch (error) {
        console.log("Audio unavailable");
    }
}

// Update player turn
function updateTurn() {
    cardX.classList.toggle("active", currentPlayer === "X");
    cardO.classList.toggle("active", currentPlayer === "O");

    statusText.textContent = getName(currentPlayer) + "'s Turn";
}

// Cell clicks
cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {

        if (!gameActive || board[index] !== "") return;

        board[index] = currentPlayer;

        cell.textContent = currentPlayer;
        cell.classList.add(currentPlayer.toLowerCase());

        playSound("click");

        checkWinner();
    });
});

function showCelebration(winnerName) {

    const container = document.getElementById("celebration");
    const title = document.getElementById("celebrationText");

    container.innerHTML = "";

    title.textContent = "🎉 " + winnerName + " WON! 🏆";
    title.classList.remove("show");

    void title.offsetWidth;
    title.classList.add("show");

    // Colourful confetti
    const colors = [
        "#ff3366", "#ffd700", "#00e5ff",
        "#8b5cf6", "#22c55e", "#ff8c00"
    ];

    for (let i = 0; i < 100; i++) {

        const piece = document.createElement("div");

        piece.className = "confetti";

        piece.style.left = Math.random() * 100 + "%";
        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDelay = Math.random() * 1.2 + "s";
        piece.style.animationDuration =
            (2 + Math.random() * 2) + "s";

        container.appendChild(piece);
    }

    // Party poppers
    ["left", "right"].forEach(side => {

        const popper = document.createElement("div");

        popper.className = "popper " + side;
        popper.textContent = "🎉";

        document.body.appendChild(popper);

        setTimeout(() => popper.remove(), 1400);
    });

    setTimeout(() => {
        container.innerHTML = "";
        title.classList.remove("show");
    }, 5000);
}


// Check winner
function checkWinner() {

    let winningCombo = null;

    for (const condition of winningConditions) {
        const [a, b, c] = condition;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {
            winningCombo = condition;
            break;
        }
    }

    if (winningCombo) {
        winningCombo.forEach(index => {
            cells[index].classList.add("winner");
        });

        gameActive = false;

        scores[currentPlayer]++;

        updateScores();

        playSound("win");
        showCelebration(getName(currentPlayer));

        const winnerName = getName(currentPlayer);

        if (scores[currentPlayer] === 2) {
            matchOver = true;

            statusText.textContent = "🏆 MATCH WINNER!";
            message.textContent = winnerName + " Wins the Match! 🎉";
            nextBtn.textContent = "NEW MATCH";

        } else {
            statusText.textContent = "🎉 ROUND WINNER!";
            message.textContent = winnerName + " Wins Round " + round + "!";
            nextBtn.textContent = "NEXT ROUND";
        }

        return;
    }

    if (!board.includes("")) {
        gameActive = false;

        playSound("draw");

        statusText.textContent = "🤝 It's a Draw!";
        message.textContent = "No winner this round!";
        nextBtn.textContent = "NEXT ROUND";

        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    updateTurn();
}

// Update scores
function updateScores() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
}

// Start a new round
function startRound() {

    board = ["", "", "", "", "", "", "", "", ""];

    gameActive = true;
    currentPlayer = "X";

    cells.forEach(cell => {
        cell.textContent = "";
        cell.className = "cell";
    });

    message.textContent = "";
    roundInfo.textContent = "ROUND " + round;

    nextBtn.textContent = "NEXT ROUND";

    updateTurn();
}

// Next round / new match
nextBtn.addEventListener("click", () => {

    if (matchOver) {
        resetMatch();
        return;
    }

    round++;
    startRound();
});

// Reset entire match
function resetMatch() {

    scores.X = 0;
    scores.O = 0;

    round = 1;
    matchOver = false;

    updateScores();
    startRound();
}

resetBtn.addEventListener("click", resetMatch);

// Dark / Light mode
themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light");

    const isLight = document.body.classList.contains("light");

    themeBtn.textContent = isLight ? "🌙" : "☀️";
});

// Update displayed player name
[nameX, nameO].forEach(input => {
    input.addEventListener("input", () => {
        if (gameActive) updateTurn();
    });
});

// Initial setup
updateTurn();

