
// ========================================
// CLEMENT KIPKORIR PORTFOLIO
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // NAVIGATION
    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            console.log("Navigating to:", link.textContent);
        });
    });

    console.log("Welcome to Clement Kipkorir's Portfolio!");

    // BACK TO TOP
    const backToTop = document.getElementById("backToTop");

    if (backToTop) {
        window.addEventListener("scroll", function () {
            backToTop.style.display =
                window.scrollY > 300 ? "block" : "none";
        });

        backToTop.addEventListener("click", function () {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    // BUSINESS CARD AUTOMATIC SLIDESHOW
    document.querySelectorAll(".project-slideshow").forEach(slideshow => {

        const slides = slideshow.querySelectorAll(".slide");

        if (slides.length > 1) {
            let currentSlide = 0;

            setInterval(() => {
                slides[currentSlide].classList.remove("active");

                currentSlide = (currentSlide + 1) % slides.length;

                slides[currentSlide].classList.add("active");
            }, 3000);
        }
    });

    // ========================================
    // CK ASSISTANT - AI CHATBOT
    // ========================================

    const panel = document.getElementById("ckChatPanel");
    const launcher = document.getElementById("ckChatLauncher");
    const closeButton = document.getElementById("ckCloseChat");
    const form = document.getElementById("ckChatForm");
    const input = document.getElementById("ckChatInput");
    const messages = document.getElementById("ckChatMessages");

    if (!panel || !launcher || !form || !input || !messages) {
        console.warn("CK Assistant elements not found.");
        return;
    }

    // YOUR CLOUDFLARE WORKER
    const API_URL =
        "https://ck-assistant.clementkipkorir4.workers.dev/";

    // Conversation history for this visitor
    let conversationHistory = [];

    // OPEN AND CLOSE CHAT
    function setChatOpen(open) {
        panel.classList.toggle("is-visible", open);
        launcher.classList.toggle("is-open", open);

        launcher.setAttribute("aria-expanded", String(open));
        panel.setAttribute("aria-hidden", String(!open));

        if (open) input.focus();
    }
// DISPLAY MESSAGES
function addMessage(text, type) {
    const message = document.createElement("div");

    message.className =
        "ck-message " +
        (type === "user"
            ? "ck-message-user"
            : "ck-message-bot");

    if (type === "bot") {
        const formatted = document.createElement("div");

        const escaped = text.replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

        let html = escaped
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(
                /(https:\/\/[^\s<]+)/g,
                '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
            );

        const lines = html.split("\n");
        let result = "";
        let inList = false;
        let listType = "";

        lines.forEach(line => {
            const bullet = line.match(/^\s*[-*]\s+(.*)/);
            const numbered = line.match(/^\s*\d+\.\s+(.*)/);

            if (bullet || numbered) {
                const newType = bullet ? "ul" : "ol";

                if (!inList || listType !== newType) {
                    if (inList) result += `</${listType}>`;
                    result += `<${newType}>`;
                    inList = true;
                    listType = newType;
                }

                result += `<li>${(bullet || numbered)[1]}</li>`;
            } else {
                if (inList) {
                    result += `</${listType}>`;
                    inList = false;
                    listType = "";
                }

                if (line.trim()) {
                    result += `<p>${line}</p>`;
                }
            }
        });

        if (inList) result += `</${listType}>`;

        formatted.innerHTML = result;
        message.appendChild(formatted);
    } else {
        message.textContent = text;
    }

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;

    return message;
}
    // CHAT CONTROLS
    launcher.addEventListener("click", () => {
        setChatOpen(!panel.classList.contains("is-visible"));
    });

    if (closeButton) {
        closeButton.addEventListener("click", () => {
            setChatOpen(false);
        });
    }

    
// SEND MESSAGE TO GEMINI
async function sendMessage(question) {

    if (!question.trim()) return;

    addMessage(question, "user");

    input.value = "";
    input.disabled = true;

    const sendButton = form.querySelector(
        'button[type="submit"], button:not([type])'
    );

    if (sendButton) sendButton.disabled = true;

    // Create animated typing indicator
    const loadingMessage = document.createElement("div");
    loadingMessage.className = "ck-message ck-message-bot ck-typing";
    loadingMessage.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;

    messages.appendChild(loadingMessage);
    messages.scrollTop = messages.scrollHeight;

    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: question,
                history: conversationHistory
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to contact the AI service."
            );
        }

        if (!data.reply) {
            throw new Error("No response received.");
        }

        // Remove typing indicator
        loadingMessage.remove();

        // Display AI response
        addMessage(data.reply, "bot");

        // Save conversation history
        conversationHistory.push(
            { role: "user", text: question },
            { role: "model", text: data.reply }
        );

        conversationHistory =
            conversationHistory.slice(-10);

    } catch (error) {

        console.error("CK Assistant error:", error);

        loadingMessage.remove();

        addMessage(
            "Sorry, I'm having trouble connecting right now. " +
            "Please try again or contact Clement through WhatsApp.",
            "bot"
        );

    } finally {

        input.disabled = false;

        if (sendButton) sendButton.disabled = false;

        input.focus();
    }
}

    // SUGGESTED QUESTIONS
    messages.querySelectorAll(".ck-suggestion").forEach(button => {

        button.addEventListener("click", () => {

            const question = button.textContent.trim();

            if (question && !input.disabled) {
                sendMessage(question);
            }

        });

    });

    // CHAT FORM SUBMISSION
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const question = input.value.trim();

        if (!question || input.disabled) return;

        sendMessage(question);

    });

    console.log("CK Assistant AI interface initialized.");

});
