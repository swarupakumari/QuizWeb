// ⚠️ Replace with your Gemini API key (safe for local testing)
const API_KEY = "AIzaSyD98LswoF9nse-4s5y3AcUKbNvh6ZyOox4";



let userResults = []; // To store user answers

async function generateQuiz() {
  const topic = document.getElementById("topic").value;
  const quizDiv = document.getElementById("quiz");
  quizDiv.innerHTML = "⏳ Generating quiz...";
  userResults = []; // reset previous results

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Create 5 multiple-choice questions about "${topic}". Each should have 4 options (A, B, C, D) and indicate the correct answer in this format: 
Q1: ...
A) ...
B) ...
C) ...
D) ...
Answer: B
Repeat for all 5 questions.`
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    console.log("Gemini response:", data);

    if (data.candidates && data.candidates[0].content.parts[0].text) {
      const quizText = data.candidates[0].content.parts[0].text;
      renderQuiz(quizText);
    } else {
      quizDiv.innerHTML = "❌ No quiz generated. Check API response.";
    }
  } catch (error) {
    console.error("Fetch error:", error);
    quizDiv.innerHTML = "❌ Error generating quiz (network or script issue).";
  }
}

function renderQuiz(text) {
  const quizDiv = document.getElementById("quiz");
  quizDiv.innerHTML = "";

  const questions = text.split(/\n(?=Q\d+:)/).filter(Boolean);

  questions.forEach((q, index) => {
    const lines = q.split("\n").filter(Boolean);
    const questionText = lines[0];
    const answerLine = lines.find(line => line.startsWith("Answer:"));
    const correctAnswer = answerLine.split("Answer:")[1].trim();

    const questionDiv = document.createElement("div");
    questionDiv.className = "question";
    questionDiv.innerHTML = `<strong>${questionText}</strong>`;

    lines.slice(1, 5).forEach(opt => {
      const optDiv = document.createElement("div");
      optDiv.className = "option";
      optDiv.textContent = opt;
      optDiv.onclick = () => {
        const isCorrect = opt.startsWith(correctAnswer);
        optDiv.classList.add(isCorrect ? "correct" : "wrong");

        userResults[index] = {
          question: questionText,
          selected: opt,
          correct: correctAnswer,
          isCorrect,
        };

        // Disable all options after click
        Array.from(questionDiv.getElementsByClassName("option")).forEach(o => o.onclick = null);

        // If all questions answered, show summary
        if (userResults.filter(r => r).length === questions.length) {
          showSummary();
        }
      };
      questionDiv.appendChild(optDiv);
    });

    quizDiv.appendChild(questionDiv);
  });
}

function showSummary() {
  const quizDiv = document.getElementById("quiz");
  const summaryDiv = document.createElement("div");
  summaryDiv.innerHTML = "<h3>✅ Quiz Summary</h3>";

  userResults.forEach((res, i) => {
    const p = document.createElement("p");
    p.innerHTML = `<strong>${res.question}</strong> — Your answer: ${res.selected} — Correct answer: ${res.correct} — <span style="color:${res.isCorrect ? 'green':'red'}">${res.isCorrect ? 'Correct' : 'Wrong'}</span>`;
    summaryDiv.appendChild(p);
  });

  quizDiv.appendChild(summaryDiv);
}
