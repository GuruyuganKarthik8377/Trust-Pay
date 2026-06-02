(function () {

    // --- CSS INJECTION ---
    const style = document.createElement('style');
    style.innerHTML = `
        .trustpay-chat-widget {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            z-index: 999999;
        }

        .trustpay-chat-btn {
            position: fixed;
            bottom: 24px;
            right: 24px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2563EB, #4F46E5);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            z-index: 1000000;
        }

        .trustpay-chat-btn:hover {
            transform: scale(1.05) translateY(-2px);
            box-shadow: 0 6px 16px rgba(37, 99, 235, 0.5);
        }

        .trustpay-chat-window {
            position: fixed;
            bottom: 100px;
            right: 24px;
            width: 340px;
            height: 480px;
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            opacity: 0;
            pointer-events: none;
            transform: translateY(20px) scale(0.95);
            transform-origin: bottom right;
            transition: opacity 0.3s ease, transform 0.3s ease;
            z-index: 999999;
            border: 1px solid rgba(0,0,0,0.05);
        }

        .trustpay-chat-window.open {
            opacity: 1;
            pointer-events: all;
            transform: translateY(0) scale(1);
        }

        .trustpay-chat-header {
            background: linear-gradient(135deg, #1E3A8A, #2563EB);
            color: white;
            padding: 16px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .trustpay-header-info {
            display: flex;
            flex-direction: column;
        }

        .trustpay-header-title {
            font-weight: 600;
            font-size: 16px;
            letter-spacing: 0.3px;
        }

        .trustpay-header-subtitle {
            font-size: 12px;
            opacity: 0.8;
            margin-top: 2px;
        }

        .trustpay-close-btn {
            background: transparent;
            border: none;
            color: rgba(255,255,255,0.8);
            font-size: 24px;
            cursor: pointer;
            line-height: 1;
            padding: 0;
            transition: color 0.2s;
        }

        .trustpay-close-btn:hover {
            color: white;
        }

        .trustpay-chat-messages {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 12px;
            background: #F8FAFC;
        }

        .trustpay-msg {
            max-width: 85%;
            padding: 10px 14px;
            border-radius: 14px;
            font-size: 14px;
            line-height: 1.4;
            word-wrap: break-word;
            animation: trustpayFadeIn 0.3s ease forwards;
        }

        @keyframes trustpayFadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .trustpay-msg-bot {
            align-self: flex-start;
            background: #ffffff;
            color: #1E293B;
            border: 1px solid #E2E8F0;
            border-bottom-left-radius: 4px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }

        .trustpay-msg-user {
            align-self: flex-end;
            background: #2563EB;
            color: white;
            border-bottom-right-radius: 4px;
            box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2);
        }

        .trustpay-quick-actions {
            padding: 10px 20px;
            background: #ffffff;
            display: flex;
            gap: 8px;
            overflow-x: auto;
            border-top: 1px solid #F1F5F9;
            scrollbar-width: none;
        }
        
        .trustpay-quick-actions::-webkit-scrollbar {
            display: none;
        }

        .trustpay-quick-btn {
            white-space: nowrap;
            background: #EFF6FF;
            color: #2563EB;
            border: 1px solid #BFDBFE;
            padding: 6px 12px;
            border-radius: 16px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
        }

        .trustpay-quick-btn:hover {
            background: #DBEAFE;
            border-color: #93C5FD;
        }

        .trustpay-chat-input-area {
            display: flex;
            padding: 14px 20px;
            background: #ffffff;
            border-top: 1px solid #E2E8F0;
            gap: 10px;
        }

        .trustpay-chat-input {
            flex: 1;
            border: 1px solid #CBD5E1;
            border-radius: 20px;
            padding: 10px 16px;
            font-size: 14px;
            outline: none;
            transition: border-color 0.2s;
        }

        .trustpay-chat-input:focus {
            border-color: #2563EB;
        }

        .trustpay-send-btn {
            background: #2563EB;
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: background 0.2s;
        }
        
        .trustpay-send-btn svg {
            width: 18px;
            height: 18px;
            margin-left: 2px;
        }

        .trustpay-send-btn:hover {
            background: #1D4ED8;
        }

        .trustpay-typing {
            font-style: italic;
            color: #64748B;
            font-size: 12px;
            align-self: flex-start;
            margin-left: 4px;
        }
        
        /* Typing Dots Animation */
        .trustpay-typing-indicator {
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 12px 16px;
            background: #ffffff;
            border: 1px solid #E2E8F0;
            border-radius: 14px;
            border-bottom-left-radius: 4px;
            width: fit-content;
            align-self: flex-start;
            margin-bottom: 12px;
        }

        .trustpay-dot {
            width: 6px;
            height: 6px;
            background: #94A3B8;
            border-radius: 50%;
            animation: trustpayType 1.4s infinite ease-in-out both;
        }

        .trustpay-dot:nth-child(1) { animation-delay: -0.32s; }
        .trustpay-dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes trustpayType {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }

        @media (max-width: 480px) {
            .trustpay-chat-window {
                width: calc(100% - 32px);
                height: 500px;
                right: 16px;
                bottom: 90px;
            }
            .trustpay-chat-btn {
                right: 16px;
                bottom: 16px;
            }
        }
    `;
    document.head.appendChild(style);

    // --- HTML INJECTION ---
    const widget = document.createElement('div');
    widget.className = 'trustpay-chat-widget';
    widget.innerHTML = `
        <div class="trustpay-chat-window" id="trustpayChatWindow">
            <div class="trustpay-chat-header">
                <div class="trustpay-header-info">
                    <span class="trustpay-header-title">TrustPay Assistant</span>
                    <span class="trustpay-header-subtitle">Instant help</span>
                </div>
                <button class="trustpay-close-btn" id="trustpayCloseBtn">&times;</button>
            </div>
            
            <div class="trustpay-chat-messages" id="trustpayMessages">
                <!-- Messages will be appended here -->
            </div>

            <div class="trustpay-quick-actions" id="trustpayQuickActions">
                <button class="trustpay-quick-btn">Send Money</button>
                <button class="trustpay-quick-btn">Check Balance</button>
                <button class="trustpay-quick-btn">Is it secure?</button>
            </div>

            <div class="trustpay-chat-input-area">
                <input type="text" class="trustpay-chat-input" id="trustpayInput" placeholder="Type a message..." autocomplete="off">
                <button class="trustpay-send-btn" id="trustpaySendBtn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </div>
        </div>

        <div class="trustpay-chat-btn" id="trustpayToggleBtn">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        </div>
    `;
    document.body.appendChild(widget);

    // --- LOGIC ---
    const chatWindow = document.getElementById('trustpayChatWindow');
    const toggleBtn = document.getElementById('trustpayToggleBtn');
    const closeBtn = document.getElementById('trustpayCloseBtn');
    const messagesContainer = document.getElementById('trustpayMessages');
    const inputField = document.getElementById('trustpayInput');
    const sendBtn = document.getElementById('trustpaySendBtn');
    const quickActionBtns = document.querySelectorAll('.trustpay-quick-btn');

    let isFirstOpen = true;

    // Toggle Chat
    function toggleChat() {
        chatWindow.classList.toggle('open');
        if (chatWindow.classList.contains('open')) {
            if (isFirstOpen) {
                setTimeout(() => {
                    addBotMessage("Hi! I'm your TrustPay assistant. How can I help you?");
                    isFirstOpen = false;
                }, 300);
            }
            inputField.focus();
        }
    }

    toggleBtn.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', () => chatWindow.classList.remove('open'));

    // Send Message
    function sendMessage(text) {
        if (!text || text.trim() === '') return;

        // Add User Message
        addUserMessage(text.trim());
        inputField.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Process Bot Response
        setTimeout(() => {
            removeTypingIndicator();
            const reply = getBotResponse(text.trim());
            addBotMessage(reply);
        }, 1000); // 1 second delay for realism
    }

    // Input Events
    sendBtn.addEventListener('click', () => sendMessage(inputField.value));
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage(inputField.value);
        }
    });

    // Quick Action Events
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sendMessage(btn.textContent);
        });
    });

    // Helper: Add User Message
    function addUserMessage(text) {
        const div = document.createElement('div');
        div.className = 'trustpay-msg trustpay-msg-user';
        div.textContent = text;
        messagesContainer.appendChild(div);
        scrollToBottom();
    }

    // Helper: Add Bot Message
    function addBotMessage(text) {
        const div = document.createElement('div');
        div.className = 'trustpay-msg trustpay-msg-bot';
        div.textContent = text;
        messagesContainer.appendChild(div);
        scrollToBottom();
    }

    // Helper: Typing Indicator
    function showTypingIndicator() {
        const div = document.createElement('div');
        div.className = 'trustpay-typing-indicator';
        div.id = 'trustpayTypingIndicator';
        div.innerHTML = `
            <div class="trustpay-dot"></div>
            <div class="trustpay-dot"></div>
            <div class="trustpay-dot"></div>
        `;
        messagesContainer.appendChild(div);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('trustpayTypingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Helper: Auto Scroll
    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // --- KEYWORD LOGIC ---
    const intents = [
        {
            name: "TRUSTPAY INFO",
            keywords: ["trustpay", "trust pay", "what is trustpay", "what is trust pay", "about trustpay", "how trustpay works", "how does trustpay work", "how does trust pay work"],
            response: "TrustPay is a next-generation fintech platform that ensures money follows intent. Every transaction is verified on blockchain for transparency, security, and auditability."
        },
        {
            name: "SECURITY",
            keywords: ["secure", "safe", "blockchain", "fraud"],
            response: "All transactions are verified on blockchain for transparency, security, and audit integrity."
        },
        {
            name: "BALANCE",
            keywords: ["balance", "wallet", "money left"],
            response: "You can view your balance in the Wallet section."
        },
        {
            name: "TRANSACTIONS",
            keywords: ["transaction", "history", "payments", "recent"],
            response: "You can view all your transactions in the Wallet section."
        },
        {
            name: "REWARDS",
            keywords: ["reward", "tpoints", "points"],
            response: "Tpoints are rewards you earn for transactions on TrustPay."
        },
        {
            name: "SEND MONEY",
            keywords: ["send money", "transfer money", "send payment"],
            response: "To send money, go to the Payments page and click 'Send Money'."
        }
    ];

    function getBotResponse(input) {
        const lowerInput = input.toLowerCase().replace(/\s+/g, ' ').trim();

        // Check intents
        for (const intent of intents) {
            for (const keyword of intent.keywords) {
                if (lowerInput.includes(keyword)) {
                    return intent.response;
                }
            }
        }

        // Return random fallback if no match
        return "I'm here to help! You can ask about TrustPay, payments, wallet, or security.";
    }
})();
