
import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2";

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-btn");

const MODEL_ID = "onnx-community/SmolLM2-135M-Instruct-ONNX-MHA";

let chatbot = null;
let conversation = [];

function addMessage(message, className) {
    const messageElement = document.createElement("div");

    messageElement.classList.add("message", className);
    messageElement.textContent = message;

    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function loadModel() {
    if (!chatbot) {
        addMessage("Loading AI model... Please wait. This may take a while the first time.", "bot-message");

        chatbot = await pipeline(
            "text-generation",
            MODEL_ID
        );
    }

    return chatbot;
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendButton.disabled) return;

    addMessage(message, "user-message");
    userInput.value = "";
    sendButton.disabled = true;

    const loadingMessage = document.createElement("div");
    loadingMessage.classList.add("message", "bot-message");
    loadingMessage.textContent = "Thinking...";
    chatBox.appendChild(loadingMessage);

    try {
        const generator = await loadModel();

        conversation.push({
            role: "user",
            content: message
        });

        const result = await generator(
            conversation,
            {
                max_new_tokens: 120,
                temperature: 0.7,
                do_sample: true
            }
        );

        const generated = result[0].generated_text;

        const reply = Array.isArray(generated)
            ? generated[generated.length - 1].content
            : generated;

        conversation.push({
            role: "assistant",
            content: reply
        });

        loadingMessage.textContent = reply;

    } catch (error) {
        console.error(error);
        loadingMessage.textContent =
            "Sorry, I couldn't load the AI model. Please check your internet connection and try again.";
    }

    sendButton.disabled = false;
    userInput.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
}

sendButton.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

