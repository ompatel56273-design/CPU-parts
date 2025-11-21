// -----------------------------------------------------
// AUTO CREATE FLOATING WINDOW + EVENT FEST CHATBOT
// -----------------------------------------------------

(function () {

    // Create floating button
    const openBtn = document.createElement("button");
    openBtn.id = "floatOpenBtn";
    openBtn.textContent = "Chat";
    document.body.appendChild(openBtn);

    // Create floating window
    const floatBox = document.createElement("div");
    floatBox.id = "floatBox";

    floatBox.innerHTML = `
        <div id="floatCloseBtn">×</div>

        <h3 style="margin-top:10px;">✨ CPU Parts Guid </h3>
        
        <div id="chatbox" style="
            width:100%; 
            height:350px; 
            background:rgba(0, 0, 0, 1);
            border-radius:12px;
            overflow:hidden;
            display:flex;
            flex-direction:column;
        ">
            <div id="messages" style="
                flex:1;
                padding:10px;
                overflow-y:auto;
                display:flex;
                flex-direction:column;
                gap:8px;
                font-size:14px;
            ">
                <div class="msg bot">Hello 👋! Ask about products, sizes, offers, or anything related to our fashion store.</div>
            </div>

            <div id="inputArea" style="display:flex; border-top:1px solid #ccc;">
                <input id="userInput" type="text" placeholder="Type your message..."
                    style="flex:1; padding:10px; border:none; outline:none;">
                <button id="sendBtn" style="
                    background:#000000;
                    color:#fff;
                    border:none;
                    border-radius: 8px;
                    padding:10px 15px;
                    cursor:pointer;
                ">Send</button>
            </div>
        </div>
    `;
    document.body.appendChild(floatBox);

    // ------- CSS -------
    const style = document.createElement("style");
style.textContent = `
    /* Floating Button (Gaming Neon Style) */
    #floatOpenBtn {
        position: fixed;
        bottom: 90px;
        left: 20px;
        background: #00eaff;
        color: #000;
        padding: 14px 25px;
        border-radius: 50px;
        border: 2px solid #00f2ff;
        cursor: pointer;
        z-index: 99999;

        font-weight: 700;
        letter-spacing: 1.2px;
        font-family: 'Orbitron', sans-serif;

        box-shadow: 0 0 18px #00f2ff, 0 0 35px #008c9e inset;
        animation: pulse 1.6s infinite ease-in-out;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    #floatOpenBtn:hover {
        transform: scale(1.08);
        box-shadow: 0 0 25px #00ffff, 0 0 50px #00a4b5 inset;
    }

    /* Chat Window */
    #floatBox {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 350px;
        padding: 15px;
        background: #0a0f1f;
        border-radius: 12px;

        border: 2px solid #00eaff;
        box-shadow: 0 0 20px #00eaffaa;

        color: white;
        z-index: 99999;
        display: none;

        font-family: 'Orbitron', sans-serif;
        animation: fadeIn 0.4s ease-in-out;
    }

    /* Close Button */
    #floatCloseBtn {
        position: absolute;
        top: 5px;
        right: 8px;
        font-size: 18px;
        cursor: pointer;

        background: #ff003c;
        color: #fff;
        padding: 4px 9px;
        border-radius: 50%;
        border: 2px solid #ff0055;
        box-shadow: 0 0 10px #ff0048;
        transition: 0.3s;
    }

    #floatCloseBtn:hover {
        background: #ff557f;
        box-shadow: 0 0 18px #ff337a;
    }

    /* Chat Messages */
    .msg {
        padding: 10px;
        border-radius: 10px;
        max-width: 80%;
        word-wrap: break-word;
        margin: 6px 0;
        font-size: 14px;

        font-family: 'Segoe UI', sans-serif;
    }

    /* User Message (Neon Blue) */
    .user {
        background: #003b5c;
        color: #a9ecff;
        align-self: flex-end;
        border: 1px solid #00eaff55;
        box-shadow: 0 0 10px #00eaff55;
    }

    /* Bot Message (Dark Grey + Neon Edge) */
    .bot {
        background: #1a1a1a;
        color: #ffffff;
        align-self: flex-start;
        border: 1px solid #00eaff33;
        box-shadow: 0 0 10px #00eaff33;
    }

    /* Animations */
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(15px); }
        to { opacity: 1; transform: translateY(0); }
    }

    @keyframes pulse {
        0% { box-shadow: 0 0 12px #00f2ff; }
        50% { box-shadow: 0 0 28px #00f2ff; }
        100% { box-shadow: 0 0 12px #00f2ff; }
    }
`;

    document.head.appendChild(style);

    // ----------- FUNCTIONALITY -----------
    openBtn.onclick = () => {
        floatBox.style.display = "block";
        openBtn.style.display = "none";
    };

    document.addEventListener("click", (e) => {
        if (e.target.id === "floatCloseBtn") {
            floatBox.style.display = "none";
            openBtn.style.display = "block";
        }
    });

    // ----------- CHATBOT LOGIC FIXED -----------
    setTimeout(() => {

        const HF_TOKEN = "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";

        import("https://cdn.jsdelivr.net/npm/@gradio/client/+esm").then(({ Client }) => {

            const input = document.getElementById("userInput");
            const btn = document.getElementById("sendBtn");
            const messages = document.getElementById("messages");

            function addMessage(text, sender) {
                const msg = document.createElement("div");
                msg.classList.add("msg", sender);
                msg.textContent = text;
                messages.appendChild(msg);
                messages.scrollTop = messages.scrollHeight;
            }

            btn.addEventListener("click", async () => {
                const userMessage = input.value.trim();
                if (!userMessage) return;

                addMessage(userMessage, "user");
                input.value = "";
                addMessage("⏳ Thinking...", "bot");

                try {
                    const client = await Client.connect("Ompatel2106/Chatbot", { hf_token: HF_TOKEN });

                    // 🔥 FIXED HERE (Gradio expects array input)
                    const result = await client.predict("/predict", [userMessage]);

                    const botMsg = result.data?.[0] || "Sorry, I didn't understand that.";
                    messages.lastChild.textContent = "💬 " + botMsg;

                } catch (err) {
                    messages.lastChild.textContent = "⚠️ Error: " + err.message;
                }
            });

            input.addEventListener("keypress", (e) => {
                if (e.key === "Enter") btn.click();
            });

        });

    }, 500);

})();
