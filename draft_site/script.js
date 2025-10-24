import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.1/firebase-app.js";
import { 
  getFirestore, collection, addDoc, onSnapshot, doc 
} from "https://www.gstatic.com/firebasejs/10.12.1/firebase-firestore.js";

const firebaseConfig = {
  // Firebase設定をここに貼り付ける
  const firebaseConfig = {
  apiKey: "AIzaSyD9edjQ7IUcIL2rsLRqEzeuWhxBCjO6GrI",
  authDomain: "draft-62d9d.firebaseapp.com",
  projectId: "draft-62d9d",
  storageBucket: "draft-62d9d.firebasestorage.app",
  messagingSenderId: "599637174681",
  appId: "1:599637174681:web:0865d66e4b571f64198b08",
  measurementId: "G-Z2BLQVJP0N"
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// スプレッドシートURL
const SHEET_URL = "https://script.google.com/macros/s/AKfycbxxxx/exec";

const playerListDiv = document.getElementById("player-list");
const resultsDiv = document.getElementById("results");
const userNameInput = document.getElementById("userName");
const draftButton = document.getElementById("draftButton");

let players = [];
let selectedPlayer = null;
let currentRound = 1;
let lockedRounds = {};

// 🧩 スプレッドシートから選手読み込み
async function loadPlayers() {
  const res = await fetch(SHEET_URL + "?t=" + Date.now());
  players = await res.json();
  showPlayers();
}

function showPlayers() {
  playerListDiv.innerHTML = "";
  players.forEach(p => {
    const div = document.createElement("div");
    div.className = "player";
    div.textContent = `${p["名前"]} (${p["チーム"]}・${p["ポジション"]})`;
    div.onclick = () => {
      document.querySelectorAll(".player").forEach(d => d.classList.remove("selected"));
      div.classList.add("selected");
      selectedPlayer = p["名前"];
    };
    playerListDiv.appendChild(div);
  });
}

// 🧩 指名ボタン
draftButton.onclick = async () => {
  const name = userNameInput.value.trim();
  if (!name || !selectedPlayer) return alert("名前と選手を選んでください");
  await addDoc(collection(db, "drafts"), {
    name,
    player: selectedPlayer,
    round: currentRound,
    time: Date.now()
  });
  selectedPlayer = null;
  document.querySelectorAll(".player").forEach(d => d.classList.remove("selected"));
};

// 🔄 Firestoreリアルタイム更新
onSnapshot(doc(db, "settings", "status"), (snap) => {
  if (snap.exists()) {
    const data = snap.data();
    currentRound = data.currentRound;
    lockedRounds = data.lockedRounds || {};
    showResults();
  }
});
onSnapshot(collection(db, "drafts"), showResults);

function showResults() {
  resultsDiv.innerHTML = `<h3>${currentRound}巡目</h3>`;
}
loadPlayers();
