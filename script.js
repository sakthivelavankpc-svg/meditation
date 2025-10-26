const stageContainer = document.getElementById("stages-container");
const addStageBtn = document.getElementById("addStageBtn");
const removeStageBtn = document.getElementById("removeStageBtn");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");
const restartBtn = document.getElementById("restartBtn");
const bellSound = document.getElementById("bellSound");

const favNameInput = document.getElementById("favName");
const saveFavBtn = document.getElementById("saveFavBtn");
const loadFavBtn = document.getElementById("loadFavBtn");
const removeFavBtn = document.getElementById("removeFavBtn");
const favSelect = document.getElementById("favSelect");

const stageName = document.getElementById("stage-name");
const timeRemaining = document.getElementById("time-remaining");
const progressFill = document.getElementById("progress-fill");
const hideableSection = document.getElementById("hideable-section");

let stages = [];
let currentStage = 0;
let timerInterval = null;
let isPaused = false;
let remainingTime = 0;
let totalStageTime = 0;

// ---------- INITIAL SETUP ----------
function initializeStages() {
  addStage("Breathing", 3);
  addStage("Focus", 4);
  addStage("Calm Mind", 5);
  loadFavouritesDropdown();
}

function addStage(name = `Stage ${stageContainer.children.length + 1}`, minutes = 3) {
  const stageDiv = document.createElement("div");
  stageDiv.classList.add("stage-item");
  stageDiv.innerHTML = `
    <label>
      <span><b>Name:</b></span> 
      <input type="text" class="stage-name-input" value="${name}" />
      <span><b>Time:</b></span> 
      <input type="number" class="stage-input" value="${minutes}" min="1" /> min
    </label>
  `;
  stageContainer.appendChild(stageDiv);
}

function removeStage() {
  if (stageContainer.children.length > 1) {
    stageContainer.removeChild(stageContainer.lastChild);
  }
}

function getStageData() {
  const names = document.querySelectorAll(".stage-name-input");
  const times = document.querySelectorAll(".stage-input");
  return Array.from(names).map((n, i) => ({
    name: n.value || `Stage ${i + 1}`,
    time: parseInt(times[i].value) * 60
  }));
}

// ---------- TIMER LOGIC ----------
function startMeditation() {
  stages = getStageData();
  currentStage = 0;
  isPaused = false;
  hideableSection.classList.add("hidden");
  startStage();
}

function startStage() {
  if (currentStage >= stages.length) {
    stageName.textContent = "Meditation Complete 🕊️";
    timeRemaining.textContent = "00:00";
    progressFill.style.width = "0%";
    playBell();
    clearInterval(timerInterval);
    return;
  }

  const stage = stages[currentStage];
  remainingTime = stage.time;
  totalStageTime = stage.time;

  stageName.textContent = stage.name;
  playBell();
  updateTimerDisplay(remainingTime);
  updateProgress();

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!isPaused) {
      remainingTime--;
      updateTimerDisplay(remainingTime);
      updateProgress();

      if (remainingTime <= 0) {
        clearInterval(timerInterval);
        currentStage++;
        setTimeout(startStage, 1000);
      }
    }
  }, 1000);
}

function updateTimerDisplay(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  timeRemaining.textContent = `${mins}:${secs}`;
}

function updateProgress() {
  const percent = (remainingTime / totalStageTime) * 100;
  progressFill.style.width = percent + "%";
}

function pauseMeditation() {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "▶ Resume" : "⏸ Pause";
}

function stopMeditation() {
  clearInterval(timerInterval);
  progressFill.style.width = "100%";
  timeRemaining.textContent = "00:00";
  stageName.textContent = "Stopped ⛔";
  hideableSection.classList.remove("hidden");
}

function restartMeditation() {
  clearInterval(timerInterval);
  currentStage = 0;
  isPaused = false;
  hideableSection.classList.remove("hidden");
  startStage();
}

function playBell() {
  const bellTime = parseInt(document.getElementById("bellTime").value) * 1000;
  bellSound.currentTime = 0;
  bellSound.play();
  setTimeout(() => bellSound.pause(), bellTime);
}

// ---------- FAVOURITES ----------
function saveFavourite() {
  const favName = favNameInput.value.trim();
  if (!favName) return alert("Please enter a favourite name!");

  const favData = {
    stages: getStageData(),
    bellTime: document.getElementById("bellTime").value
  };

  localStorage.setItem(`fav_${favName}`, JSON.stringify(favData));
  loadFavouritesDropdown();
  alert(`Saved "${favName}" successfully!`);
}

function loadFavouritesDropdown() {
  favSelect.innerHTML = ``;
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith("fav_")) {
      const name = key.replace("fav_", "");
      const option = document.createElement("option");
      option.value = key;
      option.textContent = name;
      favSelect.appendChild(option);
    }
  });
}

function loadFavourite() {
  const key = favSelect.value;
  if (!key) return alert("Please select a favourite!");

  const favData = JSON.parse(localStorage.getItem(key));
  if (!favData) return;

  stageContainer.innerHTML = "";
  favData.stages.forEach(s => addStage(s.name, s.time / 60));
  document.getElementById("bellTime").value = favData.bellTime;
  alert(`Loaded favourite "${key.replace("fav_", "")}"`);
}

function removeFavourite() {
  const selectedOptions = Array.from(favSelect.selectedOptions);
  if (selectedOptions.length === 0) return alert("Select at least one favourite to delete.");

  selectedOptions.forEach(option => localStorage.removeItem(option.value));
  loadFavouritesDropdown();
  alert("Selected favourites deleted successfully!");
}

// ---------- EVENTS ----------
startBtn.addEventListener("click", startMeditation);
pauseBtn.addEventListener("click", pauseMeditation);
stopBtn.addEventListener("click", stopMeditation);
restartBtn.addEventListener("click", restartMeditation);
addStageBtn.addEventListener("click", () => addStage());
removeStageBtn.addEventListener("click", removeStage);
saveFavBtn.addEventListener("click", saveFavourite);
loadFavBtn.addEventListener("click", loadFavourite);
removeFavBtn.addEventListener("click", removeFavourite);

// ---------- INIT ----------
initializeStages();
