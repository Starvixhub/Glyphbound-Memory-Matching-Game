(() => {
  "use strict";

  const glyphs = [
    { symbol: "✦", name: "star" },
    { symbol: "◈", name: "diamond" },
    { symbol: "☾", name: "moon" },
    { symbol: "✿", name: "flower" },
    { symbol: "⌘", name: "command" },
    { symbol: "⬡", name: "hexagon" },
    { symbol: "☼", name: "sun" },
    { symbol: "♜", name: "rook" }
  ];

  const board = document.querySelector("#board");
  const timerDisplay = document.querySelector("#timer");
  const movesDisplay = document.querySelector("#moves");
  const pairsDisplay = document.querySelector("#pairs");
  const progress = document.querySelector("#progress");
  const bestDisplay = document.querySelector("#best");
  const bestCaption = document.querySelector("#best-caption");
  const resultModal = document.querySelector("#result-modal");
  const toast = document.querySelector("#toast");
  const soundToggle = document.querySelector("#sound-toggle");

  let deck = [];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let moves = 0;
  let pairs = 0;
  let seconds = 0;
  let timerId = null;
  let started = false;
  let soundEnabled = false;
  let audioContext = null;
  let toastTimeout = null;

  const pad = value => String(value).padStart(2, "0");
  const formatTime = value => `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function playTone(frequency = 440, duration = 0.07, type = "sine") {
    if (!soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.045, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (_) {
      // Audio is an optional enhancement; gameplay works without it.
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("show"), 1700);
  }

  function getBest() {
    try {
      const raw = localStorage.getItem("glyphbound-best");
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function renderBest() {
    const best = getBest();
    if (!best || typeof best.moves !== "number" || typeof best.seconds !== "number") {
      bestDisplay.textContent = "—";
      bestCaption.textContent = "Your next record starts here.";
      return;
    }
    bestDisplay.textContent = `${best.moves} moves`;
    bestCaption.textContent = `${formatTime(best.seconds)} · previous best`;
  }

  function startTimer() {
    if (timerId || !started) return;
    timerId = setInterval(() => {
      seconds += 1;
      timerDisplay.textContent = formatTime(seconds);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function updateStats() {
    movesDisplay.textContent = pad(moves);
    pairsDisplay.textContent = pairs;
    progress.style.width = `${(pairs / glyphs.length) * 100}%`;
  }

  function makeCard(item, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.setAttribute("role", "gridcell");
    button.setAttribute("aria-label", `Hidden card ${index + 1}`);
    button.dataset.name = item.name;
    button.dataset.index = index;
    button.dataset.tone = index % 2 ? "cyan" : "purple";
    button.innerHTML = `
      <span class="card-inner">
        <span class="card-face card-back" aria-hidden="true"></span>
        <span class="card-face card-front" aria-hidden="true">${item.symbol}</span>
      </span>`;
    button.addEventListener("click", () => flipCard(button));
    return button;
  }

  function newGame() {
    stopTimer();
    deck = shuffle([...glyphs, ...glyphs]);
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    pairs = 0;
    seconds = 0;
    started = false;
    timerDisplay.textContent = "00:00";
    resultModal.classList.add("hidden");
    updateStats();
    board.replaceChildren(...deck.map(makeCard));
  }

  function flipCard(card) {
    if (lockBoard || card === firstCard || card.classList.contains("matched") || card.classList.contains("flipped")) return;
    if (!started) {
      started = true;
      startTimer();
    }
    card.classList.add("flipped");
    card.setAttribute("aria-label", `${card.dataset.name} card`);
    playTone(360, 0.055);

    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    moves += 1;
    updateStats();
    lockBoard = true;

    if (firstCard.dataset.name === secondCard.dataset.name) {
      firstCard.classList.add("matched");
      secondCard.classList.add("matched");
      firstCard.setAttribute("aria-label", `Matched ${firstCard.dataset.name}`);
      secondCard.setAttribute("aria-label", `Matched ${secondCard.dataset.name}`);
      pairs += 1;
      playTone(660, 0.12, "triangle");
      resetTurn();
      updateStats();
      if (pairs === glyphs.length) finishGame();
    } else {
      playTone(180, 0.09, "sine");
      window.setTimeout(() => {
        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");
        firstCard.setAttribute("aria-label", "Hidden card");
        secondCard.setAttribute("aria-label", "Hidden card");
        resetTurn();
      }, 760);
    }
  }

  function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
  }

  function finishGame() {
    stopTimer();
    const accuracy = Math.round((glyphs.length / Math.max(moves, glyphs.length)) * 100);
    const oldBest = getBest();
    const isNewBest = !oldBest || moves < oldBest.moves || (moves === oldBest.moves && seconds < oldBest.seconds);
    if (isNewBest) {
      try {
        localStorage.setItem("glyphbound-best", JSON.stringify({ moves, seconds }));
      } catch (_) {
        showToast("Could not save your best score in this browser.");
      }
    }
    renderBest();
    document.querySelector("#final-time").textContent = formatTime(seconds);
    document.querySelector("#final-moves").textContent = moves;
    document.querySelector("#final-accuracy").textContent = `${accuracy}%`;
    document.querySelector("#result-title").textContent = isNewBest ? "A new personal best." : "Beautifully done.";
    document.querySelector("#result-copy").textContent = isNewBest
      ? "A sharper run. Your new record is saved."
      : "Every pair found. Ready to beat that score?";
    document.querySelector("#result-symbol").textContent = isNewBest ? "✦" : "✧";
    resultModal.classList.remove("hidden");
    document.querySelector("#play-again").focus();
    playTone(520, 0.12, "triangle");
    window.setTimeout(() => playTone(780, 0.18, "triangle"), 110);
  }

  document.querySelector("#restart").addEventListener("click", () => {
    newGame();
    showToast("Fresh grid. Clear mind.");
  });
  document.querySelector("#play-again").addEventListener("click", newGame);
  resultModal.addEventListener("click", event => {
    if (event.target === resultModal) newGame();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !resultModal.classList.contains("hidden")) newGame();
  });
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle("active", soundEnabled);
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    showToast(soundEnabled ? "Sound enabled." : "Sound muted.");
    if (soundEnabled) playTone(540, 0.08);
  });

  renderBest();
  newGame();
})();