// main.js
const chatWindow = document.getElementById("chat-window");
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const status = document.getElementById("status");

const USER_ID = "user_local_1"; // change if you implement auth

function appendMessage(text, who = "bot") {
  const div = document.createElement("div");
  div.className = `msg ${who === "user" ? "user" : "bot"}`;
  if (who === "user") {
    div.innerHTML = `<div class="meta">You</div><div>${escapeHtml(text)}</div>`;
  } else {
    div.innerHTML = `<div class="meta">FitBot</div><div>${escapeHtml(text)}</div>`;
  }
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function appendTyping() {
  const div = document.createElement("div");
  div.id = "typing-indicator";
  div.className = "msg bot typing";
  div.innerHTML = `<div class="meta">FitBot</div><div>Typing...</div>`;
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById("typing-indicator");
  if (el) el.remove();
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\n", "<br/>");
}

async function sendMessage(message) {
  appendMessage(message, "user");
  input.value = "";
  appendTyping();
  status.textContent = "Sending to FitBot...";

  try {
    const resp = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: USER_ID, message })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(()=>({error: "unknown"}));
      removeTyping();
      appendMessage("Sorry, server error: " + (err.error || resp.statusText), "bot");
      status.textContent = "";
      return;
    }

    const data = await resp.json();
    removeTyping();
    appendMessage(data.reply || "No reply from FitBot.", "bot");
    status.textContent = "Last response received";
  } catch (e) {
    removeTyping();
    appendMessage("Network error: " + e.message, "bot");
    status.textContent = "";
  }
}

form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const txt = input.value.trim();
  if (!txt) return;
  sendMessage(txt);
});

// allow sending with Enter
input.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && !ev.shiftKey) {
    ev.preventDefault();
    form.requestSubmit();
  }
});
