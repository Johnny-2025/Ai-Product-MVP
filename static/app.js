// app.js -- simple frontend: send prompt to /api/chat, append messages
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("chatForm");
  const promptInput = document.getElementById("prompt");
  const chatWindow = document.getElementById("chatWindow");

  function appendMessage(text, fromMe = false) {
    const wrap = document.createElement("div");
    wrap.className = "message" + (fromMe ? " me" : "");
    const bubble = document.createElement("div");
    bubble.className = "bubble" + (fromMe ? " me" : "");
    bubble.textContent = text;
    wrap.appendChild(bubble);
    chatWindow.appendChild(wrap);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  async function sendPrompt(prompt) {
    appendMessage(prompt, true);
    // show loading placeholder
    const loader = document.createElement("div");
    loader.className = "message";
    loader.innerHTML = '<div class="bubble">Thinking…</div>';
    chatWindow.appendChild(loader);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await r.json();
      loader.remove();
      if (data.ok) {
        appendMessage(data.reply, false);
      } else {
        appendMessage("Error: " + (data.error || "unknown"), false);
      }
    } catch (e) {
      loader.remove();
      appendMessage("Network error. See console.", false);
      console.error(e);
    }
  }

  // form submit / Enter to send
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = promptInput.value.trim();
      if (!text) return;
      promptInput.value = "";
      sendPrompt(text);
    });
    // allow Enter to submit
    promptInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        form.dispatchEvent(new Event("submit"));
      }
    });
  }
});
