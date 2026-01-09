const paragraphEl = document.getElementById("paragraph");
const inputEl = document.getElementById("input");
const startBtn = document.getElementById("startBtn");
const submitBtn = document.getElementById("submitBtn");
const timerEl = document.getElementById("timer");
const difficultySelect = document.getElementById("difficultySelect");
const resultsEl = document.getElementById("results");

let timer;
let timeLeft;
let startTime;
let errors = 0;
let testText = "";

/* ----------------------------
   WORD BANKS
---------------------------- */
const easyWords = ["the","and","to","is","in","you","it","for","on","with","this","that","was","are","be","have","will","can","do"];
const mediumWords = [...easyWords,"practice","typing","focus","improve","learning","progress","accuracy","speed","system","time","work","build","result"];
const hardWords = [...mediumWords,"efficiency","consistency","performance","discipline","development","professional","environment","complexity","responsibility","concentration","productivity"];

/* ----------------------------
   HELPER FUNCTIONS
---------------------------- */
function getWordBank(level){
  if(level==="easy") return easyWords;
  if(level==="medium") return mediumWords;
  return hardWords;
}

function randomWord(bank){ return bank[Math.floor(Math.random()*bank.length)]; }

function generateSentence(wordCount, bank){
  let words=[];
  for(let i=0;i<wordCount;i++) words.push(randomWord(bank));
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return words.join(" ") + ".";
}

function generateParagraph(wordCount, level){
  const bank = getWordBank(level);
  let wordsGenerated = 0;
  let paragraph = [];
  while(wordsGenerated < wordCount){
    const wc = Math.min(wordCount - wordsGenerated, 6 + Math.floor(Math.random()*8));
    paragraph.push(generateSentence(wc, bank));
    wordsGenerated += wc;
  }
  return paragraph.join(" ");
}

// Auto words & time based on difficulty
function generateTestText(level){
  let wordTarget = 100;
  if(level==="medium") wordTarget=250;
  if(level==="hard") wordTarget=500;
  return generateParagraph(wordTarget, level);
}

function getTimeByDifficulty(level){
  if(level==="easy") return 5*60;
  if(level==="medium") return 10*60;
  return 15*60;
}

/* ----------------------------
   START TEST
---------------------------- */
startBtn.addEventListener("click", ()=>{
  const level = difficultySelect.value;
  timeLeft = getTimeByDifficulty(level);

  testText = generateTestText(level);
  paragraphEl.innerHTML = getHighlightedHTML("");

  inputEl.value="";
  inputEl.disabled=false;
  inputEl.focus();
  resultsEl.classList.add("hidden");

  errors=0;
  startTime=Date.now();

  updateTimer();
  clearInterval(timer);
  timer=setInterval(countdown,1000);
});

/* ----------------------------
   SUBMIT TEST
---------------------------- */
submitBtn.addEventListener("click", ()=>{ endTest(); });

/* ----------------------------
   TIMER
---------------------------- */
function countdown(){
  timeLeft--;
  updateTimer();
  if(timeLeft<=0) endTest();
}

function updateTimer(){
  const min=String(Math.floor(timeLeft/60)).padStart(2,"0");
  const sec=String(timeLeft%60).padStart(2,"0");
  timerEl.textContent=`Time Left: ${min}:${sec}`;
}

/* ----------------------------
   INPUT + HIGHLIGHTING
---------------------------- */
inputEl.addEventListener("input", e=>{
  if(e.inputType==="insertFromPaste"){
    inputEl.value="";
    alert("Paste is not allowed!");
    return;
  }
  paragraphEl.innerHTML = getHighlightedHTML(inputEl.value);
});

function getHighlightedHTML(typed){
  let html="";
  errors=0;
  for(let i=0;i<testText.length;i++){
    const char = testText[i];
    if(i<typed.length){
      if(typed[i]===char) html+=`<span class="correct">${char}</span>`;
      else { html+=`<span class="incorrect">${char}</span>`; errors++; }
    } else html+=char;
  }
  return html.replace(/\n/g,"<br>");
}

/* ----------------------------
   RESULTS
---------------------------- */
function endTest(){
  clearInterval(timer);
  inputEl.disabled=true;

  const chars=inputEl.value.length;
  const minutes=(Date.now()-startTime)/1000/60;

  const wpm=Math.round((chars/5)/minutes);
  const accuracy=chars>0?Math.max(0,Math.round(((chars-errors)/chars)*100)):0;

  const level = difficultySelect.value;
  document.getElementById("resTime").textContent = level==="easy"?"5 minutes":level==="medium"?"10 minutes":"15 minutes";
  document.getElementById("resWpm").textContent=wpm;
  document.getElementById("resAccuracy").textContent=accuracy;
  document.getElementById("resChars").textContent=chars;
  document.getElementById("resErrors").textContent=errors;

  resultsEl.classList.remove("hidden");
}

/* ----------------------------
   ANTI-COPY / PASTE
---------------------------- */
inputEl.addEventListener("paste",e=>e.preventDefault());
inputEl.addEventListener("drop",e=>e.preventDefault());
paragraphEl.addEventListener("copy",e=>e.preventDefault());
paragraphEl.addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("keydown", e=>{
  if(e.ctrlKey && ["c","v","x"].includes(e.key.toLowerCase())) e.preventDefault();
});
