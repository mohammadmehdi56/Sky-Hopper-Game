try {
  // Base variables
  let bird = document.querySelector(".bird");
  let img = document.getElementById("bird-1");
  let background = document.querySelector(".background").getBoundingClientRect();

  let score_val = document.querySelector(".score_val");
  let massage = document.querySelector(".massage");
  let score_title = document.querySelector(".score_tittle");

  let sound_point = new Audio("sound/point.mp3");
  let sound_die = new Audio("sound/die.mp3");

  // Levels config
  const levels = [
    { name: "Level 1", target: 5, speed: 3, gravity: 0.5, gap: 35 },
    { name: "Level 2", target: 15, speed: 4, gravity: 0.55, gap: 30 },
    { name: "Level 3", target: 30, speed: 5, gravity: 0.6, gap: 26 }
  ];

  let game_state = "Start";
  let bird_props = bird.getBoundingClientRect();
  let score = 0;
  let levelIndex = 0;
  let bird_dy = 0;
  let pipe_separation = 0;
  let timerId = null;
  let startTime = null;

  // --- Helpers ---
  function isPlaying() {
    return game_state === "play";
  }

  function updateScore() {
    score_val.textContent = score;
  }

  function showMessage(text, color = "black", autoHide = false) {
    massage.innerHTML = text;
    massage.style.color = color;
    massage.classList.add("massageStyle");
    if (autoHide) {
      setTimeout(() => {
        massage.innerHTML = "";
        massage.classList.remove("massageStyle");
      }, 1200);
    }
  }

  function setLevel(index) {
    levelIndex = index;
    move_speed = levels[levelIndex].speed;
    gravity = levels[levelIndex].gravity;
  }

  // Timer
  function startTimer() {
    startTime = Date.now();
    timerId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      score_title.innerHTML = `${levels[levelIndex].name} | Time: ${elapsed}s | Score:`;
    }, 500);
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  // Initial UI
  img.style.display = "none";
  massage.classList.add("massageStyle");

  // --- Controls ---
  document.addEventListener("keydown", (e) => {
    // Start/Restart
    if (e.key === "Enter" && game_state !== "play") {
      document.querySelectorAll(".pipe_sprite").forEach(el => el.remove());
      startGame();
    }

    // Jump
    if (e.key === "ArrowUp" && isPlaying()) {
      bird_dy = -7.6;
    }
  });

  // Start Game
function startGame() {
  stopTimer();
  score = 0;
  setLevel(0);
  pipe_separation = 0;
  bird_dy = 0;

  updateScore();
  massage.innerHTML = "";
  massage.classList.remove("massageStyle"); // white box hatane ke liye
  massage.style.color = "black";
  img.style.display = "block";

  // bird reset
  bird.style.top = "40vh";
  bird_props = bird.getBoundingClientRect();

  game_state = "play";
  startTimer();
  gameLoop();
}


  // --- Game loop ---
  function gameLoop() {
    if (!isPlaying()) return;

    apply_gravity();
    move();
    create_pipe();

    requestAnimationFrame(gameLoop);
  }

  // Gravity
  function apply_gravity() {
    bird_dy += gravity;
    if (bird_props.top <= 0 || bird_props.bottom >= background.bottom) {
      return endGame("Game Over");
    }
    bird.style.top = bird_props.top + bird_dy + "px";
    bird_props = bird.getBoundingClientRect();
  }

  // Pipes
  function create_pipe() {
    if (pipe_separation > 115) {
      pipe_separation = 0;
      let pipe_posi = Math.floor(Math.random() * 43 + 8);

      let upper = document.createElement("div");
      upper.className = "pipe_sprite";
      upper.style.top = (pipe_posi - 70) + "vh";
      upper.style.left = "100vw";
      document.body.appendChild(upper);

      let lower = document.createElement("div");
      lower.className = "pipe_sprite";
      lower.style.top = (pipe_posi + levels[levelIndex].gap) + "vh";
      lower.style.left = "100vw";
      lower.increase_score = "1";
      document.body.appendChild(lower);
    }
    pipe_separation++;
  }

  // Move and collision
  function move() {
    let pipes = document.querySelectorAll(".pipe_sprite");
    pipes.forEach(el => {
      let pipe_props = el.getBoundingClientRect();
      bird_props = bird.getBoundingClientRect();

      if (pipe_props.right <= 0) el.remove();
      else {
        // collision
        if (bird_props.left < pipe_props.left + pipe_props.width &&
          bird_props.left + bird_props.width > pipe_props.left &&
          bird_props.top < pipe_props.top + pipe_props.height &&
          bird_props.top + bird_props.height > pipe_props.top) {
          return endGame("Game Over");
        }
        // scoring
        if (pipe_props.right < bird_props.left && el.increase_score == "1") {
          score++;
          updateScore();
          el.increase_score = "0";
          sound_point.play();
          checkLevel();
        }
        el.style.left = pipe_props.left - move_speed + "px";
      }
    });
  }

  // Level check
  function checkLevel() {
    if (score >= levels[levelIndex].target) {
      if (levelIndex < levels.length - 1) {
        setLevel(levelIndex + 1);
        showMessage(`${levels[levelIndex].name} Start!`, "black", true);
      } else {
        endGame("You Win!", true);
      }
    }
  }

  // End/Win
  function endGame(msg, win = false) {
    game_state = "End";
    stopTimer();
    showMessage(`${msg}<br>Press Enter to Restart`, win ? "green" : "red");
    img.style.display = "none";
    if (!win) sound_die.play();
  }

} catch (err) {
  console.error("Error:", err);
  let massage = document.querySelector(".massage");
  if (massage) {
    massage.innerHTML = "Initialization error!";
    massage.classList.add("massageStyle");
    massage.style.color = "red";
  }
}
