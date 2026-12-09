// Logic Arena - interactive features
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  // Theme and mobile navigation
  const themeBtn = $("themeBtn");
  const savedTheme = localStorage.getItem("logicArenaTheme");
  if (savedTheme === "dark") document.body.classList.add("dark");
  const updateThemeLabel = () => {
    if (themeBtn) themeBtn.innerHTML = document.body.classList.contains("dark")
      ? "☀ <span>Light mode</span>" : "☾ <span>Dark mode</span>";
  };
  updateThemeLabel();
  themeBtn?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("logicArenaTheme", document.body.classList.contains("dark") ? "dark" : "light");
    updateThemeLabel();
  });
  $("menuToggle")?.addEventListener("click", () => $("mainNav")?.classList.toggle("open"));

  // Student registration
  $("regForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("name")?.value.trim() || "";
    const email = $("email")?.value.trim() || "";
    const roll = $("roll")?.value.trim() || "";
    const msg = $("regMsg");
    const validEmail = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email);
    // Accept the format shown in the project and the student's MITS enrollment format.
    const validRoll = /^(?:[0-9]{4}[A-Za-z]{2}[0-9]{6}|BTTC26O[0-9]{4})$/i.test(roll);
    if (name.length < 3) return showMessage(msg, "Name must be at least 3 characters.", false);
    if (!validEmail) return showMessage(msg, "Please enter a valid email address.", false);
    if (!validRoll) return showMessage(msg, "Enter a valid enrollment number.", false);
    sessionStorage.setItem("student", name);
    sessionStorage.setItem("studentEmail", email);
    sessionStorage.setItem("studentRoll", roll);
    showMessage(msg, `Registration successful. Welcome, ${name}!`, true);
  });

  function showMessage(element, message, success) {
    if (!element) return;
    element.textContent = message;
    element.className = success ? "form-message success" : "form-message error";
  }

  // Number series practice
  const series = [
    { q: "2, 4, 6, 8, ?", a: "10" },
    { q: "1, 4, 9, 16, ?", a: "25" },
    { q: "3, 6, 12, 24, ?", a: "48" },
    { q: "5, 10, 20, 40, ?", a: "80" },
    { q: "1, 2, 3, 5, ?", a: "8" }
  ];
  const seriesBody = $("seriesBody");
  if (seriesBody) {
    renderSeries();
    $("checkSeries")?.addEventListener("click", () => {
      let score = 0;
      series.forEach((item, index) => {
        const input = $(`seriesAnswer${index}`);
        const result = $(`seriesResult${index}`);
        const correct = input.value.trim() === item.a;
        if (correct) score++;
        result.textContent = correct ? "Correct" : `Answer: ${item.a}`;
        result.className = `result-cell ${correct ? "success" : "error"}`;
      });
      $("seriesScore").textContent = `Your score: ${score} / ${series.length}`;
      $("seriesScore").className = `score-message ${score === series.length ? "success" : ""}`;
    });
    $("resetSeries")?.addEventListener("click", renderSeries);
  }
  function renderSeries() {
    if (!seriesBody) return;
    seriesBody.innerHTML = series.map((item, index) =>
      `<tr><td>0${index + 1}</td><td><strong>${item.q}</strong></td><td><input id="seriesAnswer${index}" type="number" aria-label="Answer for series ${index + 1}" placeholder="Answer"></td><td id="seriesResult${index}" class="result-cell">—</td></tr>`
    ).join("");
    if ($("seriesScore")) $("seriesScore").textContent = "";
  }

  // Analogy practice
  const analogies = [
    { q: "Doctor : Hospital :: Teacher : ?", options: ["School", "Book", "Pen", "Patient"], a: "School", why: "A doctor works in a hospital; a teacher works in a school." },
    { q: "Bird : Fly :: Fish : ?", options: ["Run", "Swim", "Climb", "Sing"], a: "Swim", why: "Flying is the common movement of a bird; swimming is the common movement of a fish." },
    { q: "Hot : Cold :: Day : ?", options: ["Sun", "Night", "Light", "Morning"], a: "Night", why: "Hot and cold are opposites, as are day and night." },
    { q: "Pen : Write :: Knife : ?", options: ["Cut", "Draw", "Read", "Cook"], a: "Cut", why: "A pen is used to write; a knife is used to cut." }
  ];
  let anaIndex = 0, anaAnswered = false, anaScore = 0;
  if ($("anaQ")) showAnalogy();
  function showAnalogy() {
    const item = analogies[anaIndex];
    $("anaCount").textContent = `QUESTION 0${anaIndex + 1} / 0${analogies.length}`;
    $("anaQ").textContent = item.q;
    $("anaOpts").innerHTML = item.options.map(opt => `<button class="option-btn" type="button">${opt}</button>`).join("");
    $("anaMsg").textContent = "";
    anaAnswered = false;
    $("nextAna").textContent = anaIndex === analogies.length - 1 ? "See score →" : "Next question →";
    [...$("anaOpts").children].forEach(btn => btn.addEventListener("click", () => {
      if (anaAnswered) return;
      anaAnswered = true;
      const correct = btn.textContent === item.a;
      if (correct) anaScore++;
      [...$("anaOpts").children].forEach(option => {
        option.disabled = true;
        if (option.textContent === item.a) option.classList.add("correct");
      });
      if (!correct) btn.classList.add("wrong");
      $("anaMsg").textContent = `${correct ? "Correct! " : "Not quite. "}${item.why}`;
      $("anaMsg").className = `score-message ${correct ? "success" : "error"}`;
    }));
  }
  $("nextAna")?.addEventListener("click", () => {
    if (!anaAnswered) {
      $("anaMsg").textContent = "Choose an answer first.";
      $("anaMsg").className = "score-message error";
      return;
    }
    if (anaIndex < analogies.length - 1) { anaIndex++; showAnalogy(); }
    else {
      $("anaQ").textContent = `You scored ${anaScore} out of ${analogies.length}.`;
      $("anaOpts").innerHTML = "";
      $("anaMsg").textContent = "Refresh this page to practise again.";
      $("nextAna").disabled = true;
    }
  });

  // Caesar cipher
  function caesar(text, shift) {
    return text.replace(/[a-z]/gi, char => {
      const base = char === char.toUpperCase() ? 65 : 97;
      return String.fromCharCode((char.charCodeAt(0) - base + shift + 26) % 26 + base);
    });
  }
  function runCipher(direction) {
    const input = $("codeIn")?.value ?? "";
    const shift = Number($("shift")?.value || 1) * direction;
    if (!input.trim()) {
      $("codeOut").textContent = "Please enter some text first.";
      return;
    }
    $("codeOut").textContent = caesar(input, shift);
  }
  $("encodeBtn")?.addEventListener("click", () => runCipher(1));
  $("decodeBtn")?.addEventListener("click", () => runCipher(-1));
  $("copyCode")?.addEventListener("click", async () => {
    const text = $("codeOut")?.textContent || "";
    if (!text || text === "Your result will appear here") return;
    try {
      await navigator.clipboard.writeText(text);
      $("copyCode").textContent = "Copied!";
      setTimeout(() => $("copyCode").textContent = "Copy result", 1300);
    } catch {
      $("copyCode").textContent = "Select and copy";
    }
  });

  // Six-question mixed reasoning quiz
  const quiz = [
    { q: "Find the next number: 3, 6, 9, 12, ?", o: ["14", "15", "16", "18"], a: "15" },
    { q: "Choose the odd one out.", o: ["Apple", "Mango", "Potato", "Banana"], a: "Potato" },
    { q: "If A = 1, B = 2, C = 3, what is the value of BAD?", o: ["6", "7", "8", "9"], a: "7" },
    { q: "A is the brother of B. B is the sister of C. How is A related to C?", o: ["Brother", "Sister", "Father", "Cousin"], a: "Brother" },
    { q: "Complete the analogy: Book : Read :: Food : ?", o: ["Cook", "Eat", "Buy", "Serve"], a: "Eat" },
    { q: "Which number does not belong: 4, 9, 16, 20, 25?", o: ["4", "9", "20", "25"], a: "20" }
  ];
  let qIndex = 0, qScore = 0, seconds = 0, timerId = null, chosen = false;
  if ($("qText")) startQuiz();
  function startQuiz() {
    qIndex = 0; qScore = 0; seconds = 0; chosen = false;
    $("resultBox").hidden = true;
    $("qText").hidden = false;
    $("qOptions").hidden = false;
    $("nextQ").hidden = false;
    $("timer").textContent = "0";
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => { seconds++; $("timer").textContent = String(seconds); }, 1000);
    renderQuestion();
  }
  function renderQuestion() {
    chosen = false;
    const item = quiz[qIndex];
    $("qNo").textContent = `QUESTION ${qIndex + 1} OF ${quiz.length}`;
    $("qText").textContent = item.q;
    $("progressBar").style.width = `${(qIndex / quiz.length) * 100}%`;
    $("nextQ").disabled = true;
    $("nextQ").textContent = qIndex === quiz.length - 1 ? "Finish quiz →" : "Next question →";
    $("qOptions").innerHTML = item.o.map(option => `<button class="option-btn" type="button">${option}</button>`).join("");
    [...$("qOptions").children].forEach(button => button.addEventListener("click", () => {
      if (chosen) return;
      chosen = true;
      const correct = button.textContent === item.a;
      if (correct) qScore++;
      [...$("qOptions").children].forEach(option => {
        option.disabled = true;
        if (option.textContent === item.a) option.classList.add("correct");
      });
      if (!correct) button.classList.add("wrong");
      $("nextQ").disabled = false;
    }));
  }
  $("nextQ")?.addEventListener("click", () => {
    if (!chosen) return;
    if (qIndex < quiz.length - 1) { qIndex++; renderQuestion(); }
    else finishQuiz();
  });
  function finishQuiz() {
    clearInterval(timerId);
    $("progressBar").style.width = "100%";
    $("qText").hidden = true;
    $("qOptions").hidden = true;
    $("nextQ").hidden = true;
    $("resultBox").hidden = false;
    $("finalScore").textContent = `You answered ${qScore} out of ${quiz.length} questions correctly.`;
    $("percentage").textContent = `Your score: ${Math.round(qScore / quiz.length * 100)}% · Time: ${seconds} seconds`;
  }
  $("retry")?.addEventListener("click", startQuiz);
});