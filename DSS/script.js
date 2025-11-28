document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('chat-container');
    const nextBtn = document.getElementById('next-btn');
    const menuBtn = document.getElementById('menu-btn');
    const modal = document.getElementById('menu-modal');
    const closeBtn = document.querySelector('.close-btn');
    const langSelect = document.getElementById('lang-select');
    const coverScreen = document.getElementById('cover-screen');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const controls = document.getElementById('controls');
    const homeBtn = document.getElementById('opt-home');
    
    const restartModal = document.getElementById('restart-modal');
    const confirmRestartBtn = document.getElementById('confirm-restart-btn');
    const cancelRestartBtn = document.getElementById('cancel-restart-btn');

    const aboutModal = document.getElementById('about-modal');
    const aboutBtn = document.getElementById('opt-about');
    const closeAboutBtn = document.querySelector('.close-about-btn');

    // Language Logic
    const savedLang = localStorage.getItem('dss_language') || 'es';
    if (langSelect) {
        langSelect.value = savedLang;
        langSelect.addEventListener('change', () => {
            localStorage.setItem('dss_language', langSelect.value);
            location.reload();
        });
    }

    let chatData;
    switch(savedLang) {
        case 'de': chatData = typeof chatData_de !== 'undefined' ? chatData_de : []; break;
        case 'en': chatData = typeof chatData_en !== 'undefined' ? chatData_en : []; break;
        default: chatData = typeof chatData_es !== 'undefined' ? chatData_es : [];
    }

    let nextRequested = false;
    let currentIndex = 0;

    // Check Local Storage
    const savedIndex = localStorage.getItem('dss_chat_index');
    if (savedIndex && parseInt(savedIndex) > 0) {
        startBtn.textContent = 'Continue';
        restartBtn.style.display = 'block';
        currentIndex = parseInt(savedIndex);
    }

    // Start Button Logic
    startBtn.addEventListener('click', () => {
        coverScreen.style.display = 'none';
        controls.style.display = 'flex'; // Show controls
        playChat();
    });

    // Restart Button Logic
    restartBtn.addEventListener('click', () => {
        restartModal.style.display = 'block';
    });

    confirmRestartBtn.addEventListener('click', () => {
        localStorage.removeItem('dss_chat_index');
        location.reload();
    });

    cancelRestartBtn.addEventListener('click', () => {
        restartModal.style.display = 'none';
    });

    // Home Button Logic
    homeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        location.reload();
    });

    // About Button Logic
    aboutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.style.display = 'none'; // Close main menu
        aboutModal.style.display = 'block';
    });

    closeAboutBtn.addEventListener('click', () => {
        aboutModal.style.display = 'none';
    });

    // Menu Logic
    menuBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
        if (event.target == restartModal) {
            restartModal.style.display = 'none';
        }
        if (event.target == aboutModal) {
            aboutModal.style.display = 'none';
        }
    });

    nextBtn.addEventListener('click', () => {
        nextRequested = true;
    });

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function playChat() {
        // If continuing, render previous messages instantly
        if (currentIndex > 0) {
            for (let i = 0; i < currentIndex; i++) {
                const msg = chatData[i];
                const msgDiv = document.createElement('div');
                msgDiv.classList.add('msg');
                msgDiv.classList.add(msg.author);
                msgDiv.textContent = msg.texto;
                container.appendChild(msgDiv);
            }
            window.scrollTo(0, document.body.scrollHeight);
        }

        for (let i = currentIndex; i < chatData.length; i++) {
            const msg = chatData[i];
            
            // Wait for next button click to start processing this message
            while (!nextRequested) {
                await wait(100);
            }
            nextRequested = false; 

            // Handle Thinking Phase if delay > 0
            if (msg.delay > 0) {
                // Create thinking element
                const thinkingDiv = document.createElement('div');
                thinkingDiv.classList.add('msg');
                thinkingDiv.classList.add(msg.author);
                thinkingDiv.classList.add('thinking');
                thinkingDiv.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
                
                container.appendChild(thinkingDiv);
                window.scrollTo(0, document.body.scrollHeight);

                 // Wait for next click to finish thinking
                while (!nextRequested) {
                    await wait(100);
                }
                nextRequested = false;
                
                // Remove thinking bubble
                container.removeChild(thinkingDiv);
            }

            // Create message element
            const msgDiv = document.createElement('div');
            msgDiv.classList.add('msg');
            msgDiv.classList.add(msg.author); // 'capitan' or 'pc'
            msgDiv.textContent = msg.texto;

            container.appendChild(msgDiv);

            // Scroll to bottom
            window.scrollTo(0, document.body.scrollHeight);
            
            // Save progress
            localStorage.setItem('dss_chat_index', i + 1);
        }
    }
    
    // Removed auto call to playChat()
});
