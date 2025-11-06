document.addEventListener("DOMContentLoaded", () => {
  candyCrushGame();
});

function candyCrushGame() {
  const grid = document.querySelector(".grid");
  const scoreDisplay = document.getElementById("score");
  const timerDisplay = document.getElementById("timer");
  const coinsDisplay = document.getElementById("coins");
  const gameOverModal = document.getElementById("gameOverModal");
  const finalScoreDisplay = document.getElementById("finalScore");
  const gameOverReasonDisplay = document.getElementById("gameOverReason");
  const shopModal = document.getElementById("shopModal");
  const shopBtn = document.getElementById("shopBtn");
  const closeShopBtn = document.getElementById("closeShopBtn");

  const width = 8;
  const squares = [];
  let score = 0;
  let coins = 0;
  let selectedSquare = null;
  let gameActive = true;
  let timeLeft = 60;
  let timerInterval = null;
  let comboCount = 0;
  let comboTimeout = null;
  let lastMatchTime = 0;
  let comboMultiplier = 1;

  const candyColors = [
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/red-candy.png)",
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/blue-candy.png)",
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/green-candy.png)",
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/yellow-candy.png)",
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/orange-candy.png)",
      "url(https://raw.githubusercontent.com/arpit456jain/Amazing-Js-Projects/master/Candy%20Crush/utils/purple-candy.png)",
  ];

  function createParticles(x, y, count = 8) {
    const colors = ['#FFD700', '#FF6B6B', '#4CAF50', '#2196F3', '#FF9800'];
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';

      const angle = (i / count) * Math.PI * 2;
      const velocity = 50 + Math.random() * 100;
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      particle.style.left = x + 'px';
      particle.style.top = y + 'px';
      particle.style.width = '10px';
      particle.style.height = '10px';
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.setProperty('--tx', tx + 'px');
      particle.style.setProperty('--ty', ty + 'px');
      particle.style.boxShadow = `0 0 10px ${particle.style.backgroundColor}`;

      document.body.appendChild(particle);

      setTimeout(() => particle.remove(), 800);
    }
  }

  function showScorePopup(x, y, points) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = '+' + points;
    popup.style.left = x + 'px';
    popup.style.top = y + 'px';

    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
  }

  function showComboIndicator(x, y, count) {
    const indicator = document.createElement('div');
    indicator.className = 'combo-indicator';
    indicator.textContent = count + 'x COMBO!';
    indicator.style.left = x + 'px';
    indicator.style.top = y + 'px';

    document.body.appendChild(indicator);
    setTimeout(() => indicator.remove(), 800);
  }

  function triggerScreenShake(intensity = 1) {
    const duration = 150 * intensity;
    grid.style.animation = `none`;

    setTimeout(() => {
      grid.style.animation = `screenShake ${duration}ms ease-in-out`;
    }, 10);
  }

  function addMatchFlashEffect(squares) {
    squares.forEach(sq => {
      sq.classList.add('match-flash');
      setTimeout(() => sq.classList.remove('match-flash'), 400);
    });
  }

  function updateComboCounter() {
    comboCount++;

    clearTimeout(comboTimeout);
    comboTimeout = setTimeout(() => {
      comboCount = 0;
    }, 2000);

    if (comboCount > 1) {
      showComboIndicator(
        window.innerWidth / 2,
        window.innerHeight / 2,
        comboCount
      );
    }

    return comboCount;
  }

  function applyDropFallAnimation(square) {
    square.style.animation = 'none';
    setTimeout(() => {
      square.style.animation = `dropFall 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)`;
    }, 10);
  }

  function addCoins(amount) {
    coins += amount;
    coinsDisplay.innerHTML = coins;
  }

  function purchaseItem(type, cost) {
    if (coins < cost) {
      alert("Not enough coins!");
      return;
    }

    coins -= cost;
    coinsDisplay.innerHTML = coins;

    switch(type) {
      case 'power-up':
        triggerScreenShake(1);
        createParticles(window.innerWidth / 2, window.innerHeight / 2, 20);
        alert("Power-up activated! x2 score bonus for 10 seconds!");
        break;

      case 'time':
        timeLeft += 30;
        timerDisplay.innerHTML = timeLeft;
        showScorePopup(timerDisplay.getBoundingClientRect().left, timerDisplay.getBoundingClientRect().top, '+30s');
        break;

      case 'combo':
        comboMultiplier = 2;
        setTimeout(() => { comboMultiplier = 1; }, 15000);
        alert("Combo multiplier activated! x2 combo bonus for 15 seconds!");
        break;

      case 'special':
        triggerScreenShake(1.5);
        createParticles(window.innerWidth / 2, window.innerHeight / 2, 30);
        score += 500;
        scoreDisplay.innerHTML = score;
        break;
    }
  }

  function setupShopListeners() {
    shopBtn.addEventListener('click', () => {
      shopModal.classList.add('active');
    });

    closeShopBtn.addEventListener('click', () => {
      shopModal.classList.remove('active');
    });

    shopModal.addEventListener('click', (e) => {
      if (e.target === shopModal) {
        shopModal.classList.remove('active');
      }
    });

    const buyButtons = document.querySelectorAll('.buy-btn');
    buyButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const cost = parseInt(e.target.dataset.cost);
        const type = e.target.dataset.type;
        purchaseItem(type, cost);
      });
    });
  }

  // Start timer
  function startTimer() {
      timerInterval = setInterval(() => {
          if (gameActive) {
              timeLeft--;
              timerDisplay.innerHTML = timeLeft;

              if (timeLeft <= 10) {
                  timerDisplay.classList.add('timer-critical');
                  if (timeLeft === 10) {
                    triggerScreenShake(0.3);
                  }
              } else {
                  timerDisplay.classList.remove('timer-critical');
              }

              if (timeLeft <= 0) {
                  endGame("Time's up!");
              }
          }
      }, 1000);
  }

  // End game
  function endGame(reason) {
      gameActive = false;
      clearInterval(timerInterval);
      selectedSquare = null;

      setTimeout(() => {
          finalScoreDisplay.innerHTML = score;
          gameOverReasonDisplay.innerHTML = reason;
          gameOverModal.classList.add("show");
      }, 500);
  }

  // Check for valid moves
  function hasValidMoves() {
      for (let i = 0; i < width * width; i++) {
          const validMoves = [
              i - 1,
              i - width,
              i + 1,
              i + width
          ];

          for (let move of validMoves) {
              if (move < 0 || move >= width * width) continue;

              // Check row boundaries
              if (i % width === width - 1 && (move === i + 1)) continue;
              if (i % width === 0 && (move === i - 1)) continue;

              // Simulate swap
              const color1 = squares[i].style.backgroundImage;
              const color2 = squares[move].style.backgroundImage;

              if (color1 === "" || color2 === "") continue;

              // Swap temporarily
              squares[i].style.backgroundImage = color2;
              squares[move].style.backgroundImage = color1;

              // Check if match exists
              let hasMatch = checkForMatchAtPosition(i) || checkForMatchAtPosition(move);

              // Swap back
              squares[i].style.backgroundImage = color1;
              squares[move].style.backgroundImage = color2;

              if (hasMatch) return true;
          }
      }
      return false;
  }

  function checkForMatchAtPosition(pos) {
      // Check row
      let row = Math.floor(pos / width);
      let col = pos % width;

      let rowCount = 1;
      for (let i = col - 1; i >= 0 && squares[row * width + i].style.backgroundImage === squares[pos].style.backgroundImage; i--) {
          rowCount++;
      }
      for (let i = col + 1; i < width && squares[row * width + i].style.backgroundImage === squares[pos].style.backgroundImage; i++) {
          rowCount++;
      }
      if (rowCount >= 3) return true;

      // Check column
      let colCount = 1;
      for (let i = row - 1; i >= 0 && squares[i * width + col].style.backgroundImage === squares[pos].style.backgroundImage; i--) {
          colCount++;
      }
      for (let i = row + 1; i < width && squares[i * width + col].style.backgroundImage === squares[pos].style.backgroundImage; i++) {
          colCount++;
      }
      if (colCount >= 3) return true;

      return false;
  }

  // Creating Game Board
  function createBoard() {
      for (let i = 0; i < width * width; i++) {
          const square = document.createElement("div");
          square.setAttribute("id", i);
          let randomColor = Math.floor(Math.random() * candyColors.length);
          square.style.backgroundImage = candyColors[randomColor];
          square.style.opacity = "0";
          square.style.transform = "scale(0)";
          grid.appendChild(square);
          squares.push(square);

          // Staggered animation on load
          setTimeout(() => {
              square.style.transition = "all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)";
              square.style.opacity = "1";
              square.style.transform = "scale(1)";
          }, i * 20);

          // Click to select and swap
          square.addEventListener("click", () => swapCandy(i));
      }
  }
  createBoard();
  startTimer();

  // Click-based candy swapping
  function swapCandy(clickedId) {
      if (!gameActive) return;

      if (selectedSquare === null) {
          selectedSquare = clickedId;
          squares[clickedId].classList.add("selected");
      } else {
          if (selectedSquare === clickedId) {
              squares[clickedId].classList.remove("selected");
              selectedSquare = null;
              return;
          }

          // Check if adjacent
          let validMoves = [
              selectedSquare - 1,
              selectedSquare - width,
              selectedSquare + 1,
              selectedSquare + width
          ];

          if (validMoves.includes(clickedId)) {
              // Animate swap
              swapSquares(selectedSquare, clickedId);
              squares[selectedSquare].classList.remove("selected");
              selectedSquare = null;
          } else {
              squares[selectedSquare].classList.remove("selected");
              selectedSquare = clickedId;
              squares[clickedId].classList.add("selected");
          }
      }
  }

  function swapSquares(id1, id2) {
      const color1 = squares[id1].style.backgroundImage;
      const color2 = squares[id2].style.backgroundImage;

      squares[id1].style.transition = "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)";
      squares[id2].style.transition = "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)";

      squares[id1].style.backgroundImage = color2;
      squares[id2].style.backgroundImage = color1;

      squares[id1].style.animation = "candySquish 0.3s ease";
      squares[id2].style.animation = "candySquish 0.3s ease";

      setTimeout(() => {
          squares[id1].style.transition = "all 0.1s ease";
          squares[id2].style.transition = "all 0.1s ease";
          squares[id1].style.animation = "none";
          squares[id2].style.animation = "none";
      }, 300);
  }

  //Dropping candies once some have been cleared
  function moveIntoSquareBelow() {
      for (i = 0; i < 55; i++) {
          if (squares[i + width].style.backgroundImage === "") {
              squares[i + width].style.backgroundImage =
                  squares[i].style.backgroundImage;
              squares[i].style.backgroundImage = "";

              applyDropFallAnimation(squares[i + width]);

              const firstRow = [0, 1, 2, 3, 4, 5, 6, 7];
              const isFirstRow = firstRow.includes(i);
              if (isFirstRow && squares[i].style.backgroundImage === "") {
                  let randomColor = Math.floor(
                      Math.random() * candyColors.length
                  );
                  squares[i].style.backgroundImage = candyColors[randomColor];
                  applyDropFallAnimation(squares[i]);
              }
          }
      }
  }

  ///-> Checking for Matches <-///

  //For Row of Four
  function checkRowForFour() {
      for (i = 0; i < 60; i++) {
          let rowOfFour = [i, i + 1, i + 2, i + 3];
          let decidedColor = squares[i].style.backgroundImage;
          const isBlank = squares[i].style.backgroundImage === "";

          const notValid = [
              5,
              6,
              7,
              13,
              14,
              15,
              21,
              22,
              23,
              29,
              30,
              31,
              37,
              38,
              39,
              45,
              46,
              47,
              53,
              54,
              55
          ];
          if (notValid.includes(i)) continue;

          if (
              rowOfFour.every(
                  (index) =>
                      squares[index].style.backgroundImage === decidedColor &&
                      !isBlank
              )
          ) {
              updateComboCounter();
              const points = 4 * comboMultiplier;
              score += points;
              addCoins(10);
              scoreDisplay.innerHTML = score;
              triggerScreenShake(0.5);
              addMatchFlashEffect(rowOfFour.map(idx => squares[idx]));

              rowOfFour.forEach((index) => {
                  squares[index].classList.add("crushing");
                  const rect = squares[index].getBoundingClientRect();
                  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
                  showScorePopup(rect.left + rect.width / 2, rect.top, 4);

                  setTimeout(() => {
                      squares[index].style.backgroundImage = "";
                      squares[index].classList.remove("crushing");
                  }, 300);
              });
          }
      }
  }
  checkRowForFour();

  //For Column of Four
  function checkColumnForFour() {
      for (i = 0; i < 39; i++) {
          let columnOfFour = [i, i + width, i + width * 2, i + width * 3];
          let decidedColor = squares[i].style.backgroundImage;
          const isBlank = squares[i].style.backgroundImage === "";

          if (
              columnOfFour.every(
                  (index) =>
                      squares[index].style.backgroundImage === decidedColor &&
                      !isBlank
              )
          ) {
              updateComboCounter();
              const points = 4 * comboMultiplier;
              score += points;
              addCoins(10);
              scoreDisplay.innerHTML = score;
              triggerScreenShake(0.5);
              addMatchFlashEffect(columnOfFour.map(idx => squares[idx]));

              columnOfFour.forEach((index) => {
                  squares[index].classList.add("crushing");
                  const rect = squares[index].getBoundingClientRect();
                  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
                  showScorePopup(rect.left + rect.width / 2, rect.top, 4);

                  setTimeout(() => {
                      squares[index].style.backgroundImage = "";
                      squares[index].classList.remove("crushing");
                  }, 300);
              });
          }
      }
  }
  checkColumnForFour();

  //For Row of Three
  function checkRowForThree() {
      for (i = 0; i < 61; i++) {
          let rowOfThree = [i, i + 1, i + 2];
          let decidedColor = squares[i].style.backgroundImage;
          const isBlank = squares[i].style.backgroundImage === "";

          const notValid = [
              6,
              7,
              14,
              15,
              22,
              23,
              30,
              31,
              38,
              39,
              46,
              47,
              54,
              55
          ];
          if (notValid.includes(i)) continue;

          if (
              rowOfThree.every(
                  (index) =>
                      squares[index].style.backgroundImage === decidedColor &&
                      !isBlank
              )
          ) {
              updateComboCounter();
              const points = 3 * comboMultiplier;
              score += points;
              addCoins(5);
              scoreDisplay.innerHTML = score;
              triggerScreenShake(0.3);
              addMatchFlashEffect(rowOfThree.map(idx => squares[idx]));

              rowOfThree.forEach((index) => {
                  squares[index].classList.add("crushing");
                  const rect = squares[index].getBoundingClientRect();
                  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 5);
                  showScorePopup(rect.left + rect.width / 2, rect.top, 3);

                  setTimeout(() => {
                      squares[index].style.backgroundImage = "";
                      squares[index].classList.remove("crushing");
                  }, 300);
              });
          }
      }
  }
  checkRowForThree();

  //For Column of Three
  function checkColumnForThree() {
      for (i = 0; i < 47; i++) {
          let columnOfThree = [i, i + width, i + width * 2];
          let decidedColor = squares[i].style.backgroundImage;
          const isBlank = squares[i].style.backgroundImage === "";

          if (
              columnOfThree.every(
                  (index) =>
                      squares[index].style.backgroundImage === decidedColor &&
                      !isBlank
              )
          ) {
              updateComboCounter();
              const points = 3 * comboMultiplier;
              score += points;
              addCoins(5);
              scoreDisplay.innerHTML = score;
              triggerScreenShake(0.3);
              addMatchFlashEffect(columnOfThree.map(idx => squares[idx]));

              columnOfThree.forEach((index) => {
                  squares[index].classList.add("crushing");
                  const rect = squares[index].getBoundingClientRect();
                  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 5);
                  showScorePopup(rect.left + rect.width / 2, rect.top, 3);

                  setTimeout(() => {
                      squares[index].style.backgroundImage = "";
                      squares[index].classList.remove("crushing");
                  }, 300);
              });
          }
      }
  }
  checkColumnForThree();

  setupShopListeners();

  let gameLoopCount = 0;
  window.setInterval(function () {
      if (!gameActive) return;

      checkRowForFour();
      checkColumnForFour();
      checkRowForThree();
      checkColumnForThree();
      moveIntoSquareBelow();

      gameLoopCount++;
      if (gameLoopCount % 10 === 0 && !hasValidMoves()) {
          endGame("No valid moves!");
      }
  }, 100);
}
