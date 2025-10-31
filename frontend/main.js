document.getElementById("send-btn").addEventListener("click", sendMessage);
document.getElementById("user-input").addEventListener("keypress", function (e) {
  if (e.key === "Enter") sendMessage();
});

async function sendMessage() {
  const input = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const message = input.value.trim();
  if (!message) return;

  // User message
  chatBox.innerHTML += `<div class="user-message">${message}</div>`;
  input.value = "";

  // Loading
  const loading = document.createElement("div");
  loading.className = "bot-message";
  loading.textContent = "FitBot is typing...";
  chatBox.appendChild(loading);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    loading.remove();

    if (data.reply) {
      chatBox.innerHTML += `<div class="bot-message">${data.reply}</div>`;
    } else {
      chatBox.innerHTML += `<div class="bot-message">Sorry, something went wrong.</div>`;
    }
  } catch {
    loading.remove();
    chatBox.innerHTML += `<div class="bot-message">⚠️ Server error. Please try again later.</div>`;
  }

  chatBox.scrollTop = chatBox.scrollHeight;
}
