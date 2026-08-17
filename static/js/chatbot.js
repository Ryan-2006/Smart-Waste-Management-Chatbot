// AI Waste Assistant Chatbot Interface
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const voiceBtn = document.getElementById('chat-voice-btn');
    const chatContainer = document.getElementById('chat-messages');

    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', sendChatMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    if (voiceBtn) {
        initVoiceInput(voiceBtn, chatInput);
    }

    // Attach click listeners to suggestion chips
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('chip')) {
            const text = e.target.innerText;
            if (chatInput) {
                chatInput.value = text;
                sendChatMessage();
            }
        }
    });
});

async function sendChatMessage() {
    const chatInput = document.getElementById('chat-input');
    const chatContainer = document.getElementById('chat-messages');
    const query = chatInput.value.trim();
    if (!query) return;

    // Render User Message
    appendMessage(query, 'user');
    chatInput.value = '';

    // Show Typing Indicator
    const typingId = appendTypingIndicator();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: query })
        });
        const data = await response.json();
        removeTypingIndicator(typingId);

        if (data.reply) {
            appendMessage(data.reply, 'bot', data.suggestions);
        } else {
            appendMessage("Sorry, I had trouble processing that question. Please try asking again!", 'bot');
        }
    } catch (err) {
        removeTypingIndicator(typingId);
        appendMessage("Unable to connect to EcoSort AI server. Please check your connection.", 'bot');
    }
}

function appendMessage(text, sender, suggestions = []) {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    const row = document.createElement('div');
    row.className = `message-row ${sender}-row`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerText = sender === 'user' ? '👤' : '🤖';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    // Parse Markdown & Line breaks
    bubble.innerHTML = parseMarkdown(text);

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatContainer.appendChild(row);

    // Append suggestion chips if provided
    if (suggestions && suggestions.length > 0) {
        const chipsDiv = document.createElement('div');
        chipsDiv.className = 'suggestion-chips';
        suggestions.forEach(sug => {
            const chip = document.createElement('span');
            chip.className = 'chip';
            chip.innerText = sug;
            chipsDiv.appendChild(chip);
        });
        chatContainer.appendChild(chipsDiv);
    }

    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function parseMarkdown(text) {
    let html = text
        .replace(/^### (.*$)/gim, '<h4 style="margin: 6px 0; font-size: 1.1rem; color: #34d399;">$1</h4>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/• (.*$)/gim, '<div style="margin-left: 10px;">• $1</div>')
        .replace(/\n\n/g, '<br/><br/>')
        .replace(/\n/g, '<br/>');
    return html;
}

function appendTypingIndicator() {
    const chatContainer = document.getElementById('chat-messages');
    const id = 'typing-' + Date.now();
    const row = document.createElement('div');
    row.className = 'message-row bot-row';
    row.id = id;
    row.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="message-bubble" style="color: #94a3b8;">
            <em>EcoSort AI is thinking... 💭</em>
        </div>
    `;
    chatContainer.appendChild(row);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function initVoiceInput(voiceBtn, chatInput) {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        voiceBtn.title = "Speech recognition not supported on this browser.";
        return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceBtn.addEventListener('click', () => {
        recognition.start();
        voiceBtn.style.color = '#ef4444';
    });

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        voiceBtn.style.color = '';
        sendChatMessage();
    };

    recognition.onerror = () => {
        voiceBtn.style.color = '';
    };

    recognition.onend = () => {
        voiceBtn.style.color = '';
    };
}
