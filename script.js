// JavaScript interactive features for Love Mail App

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const envelopeBtn = document.getElementById('envelopeBtn');
    const loveModal = document.getElementById('loveModal');
    const closeModal = document.getElementById('closeModal');
    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');
    const modalMainContent = document.getElementById('modalMainContent');
    const celebrateBox = document.getElementById('celebrateBox');
    
    // Header & Customizer elements
    const musicBtn = document.getElementById('musicBtn');
    const customizeBtn = document.getElementById('customizeBtn');
    const customizerModal = document.getElementById('customizerModal');
    const closeCustomizer = document.getElementById('closeCustomizer');
    const recipientNameDisplay = document.getElementById('recipientNameDisplay');
    const loveMessageDisplay = document.getElementById('loveMessageDisplay');
    const customForm = document.getElementById('customForm');
    const customNameInput = document.getElementById('customNameInput');
    const customMsgInput = document.getElementById('customMsgInput');
    const generatedLinkBox = document.getElementById('generatedLinkBox');
    const copyLinkBtn = document.getElementById('copyLinkBtn');

    let audioContext = null;
    let isPlayingMusic = false;
    let musicInterval = null;

    // Parse URL Params for personalized messages
    const urlParams = new URLSearchParams(window.location.search);
    const paramName = urlParams.get('name');
    const paramMsg = urlParams.get('msg');

    if (paramName) {
        recipientNameDisplay.textContent = paramName;
        customNameInput.value = paramName;
    }
    if (paramMsg) {
        loveMessageDisplay.textContent = paramMsg;
        customMsgInput.value = paramMsg;
    }

    // 1. FLOATING HEARTS CANVAS ANIMATION
    const canvas = document.getElementById('heartCanvas');
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    class Heart {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = height + Math.random() * 100;
            this.size = Math.random() * 14 + 10;
            this.speedY = Math.random() * 1.5 + 0.5;
            this.speedX = Math.sin(Math.random() * Math.PI) * 0.5;
            this.opacity = Math.random() * 0.6 + 0.2;
            this.color = `hsl(${Math.random() * 30 + 340}, 100%, ${Math.random() * 20 + 65}%)`;
            this.rotation = Math.random() * Math.PI;
            this.rotSpeed = (Math.random() - 0.5) * 0.02;
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotSpeed;
            if (this.y < -30) {
                this.reset();
            }
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            
            // Draw Heart Shape
            ctx.beginPath();
            const topCurveHeight = this.size * 0.3;
            ctx.moveTo(0, topCurveHeight);
            ctx.bezierCurveTo(0, 0, -this.size / 2, 0, -this.size / 2, topCurveHeight);
            ctx.bezierCurveTo(-this.size / 2, (this.size + topCurveHeight) / 2, 0, this.size, 0, this.size);
            ctx.bezierCurveTo(0, this.size, this.size / 2, (this.size + topCurveHeight) / 2, this.size / 2, topCurveHeight);
            ctx.bezierCurveTo(this.size / 2, 0, 0, 0, 0, topCurveHeight);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    const hearts = Array.from({ length: 35 }, () => new Heart());

    function animateHearts() {
        ctx.clearRect(0, 0, width, height);
        hearts.forEach(h => {
            h.update();
            h.draw();
        });
        requestAnimationFrame(animateHearts);
    }
    animateHearts();

    // 2. ROMANTIC MUSIC SYNTH (Web Audio API)
    function playRomanticChime() {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C, E, G, C, E, G
        let noteIndex = 0;

        if (musicInterval) clearInterval(musicInterval);

        musicInterval = setInterval(() => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            
            osc.type = 'sine';
            const freq = notes[noteIndex % notes.length] * (1 + (Math.random() * 0.05));
            osc.frequency.setValueAtTime(freq, audioContext.currentTime);

            gain.gain.setValueAtTime(0.01, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.15, audioContext.currentTime + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.2);

            osc.connect(gain);
            gain.connect(audioContext.destination);

            osc.start();
            osc.stop(audioContext.currentTime + 1.3);

            noteIndex++;
        }, 400);
    }

    function stopRomanticChime() {
        if (musicInterval) {
            clearInterval(musicInterval);
            musicInterval = null;
        }
    }

    musicBtn.addEventListener('click', () => {
        isPlayingMusic = !isPlayingMusic;
        if (isPlayingMusic) {
            playRomanticChime();
            musicBtn.innerHTML = '🎵 Music: ON';
            musicBtn.style.background = 'rgba(255, 42, 109, 0.4)';
        } else {
            stopRomanticChime();
            musicBtn.innerHTML = '🎶 Play Music';
            musicBtn.style.background = 'rgba(255, 255, 255, 0.1)';
        }
    });

    // 3. OPEN ENVELOPE -> SHOW POPUP
    envelopeBtn.addEventListener('click', () => {
        loveModal.classList.add('active');
        if (!isPlayingMusic) {
            isPlayingMusic = true;
            playRomanticChime();
            musicBtn.innerHTML = '🎵 Music: ON';
            musicBtn.style.background = 'rgba(255, 42, 109, 0.4)';
        }
        triggerConfettiBurst(false);
    });

    closeModal.addEventListener('click', () => {
        loveModal.classList.remove('active');
    });

    // 4. EVASIVE "NO" BUTTON (Playfully runs away)
    btnNo.addEventListener('mouseover', moveNoButton);
    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault();
        moveNoButton();
    });

    function moveNoButton() {
        const modalRect = loveModal.getBoundingClientRect();
        const btnRect = btnNo.getBoundingClientRect();

        const maxX = modalRect.width - btnRect.width - 40;
        const maxY = modalRect.height - btnRect.height - 40;

        const randomX = (Math.random() - 0.5) * 200;
        const randomY = (Math.random() - 0.5) * 100;

        btnNo.style.position = 'relative';
        btnNo.style.transform = `translate(${randomX}px, ${randomY}px)`;
    }

    // 5. CLICK "YES" -> CELEBRATION
    btnYes.addEventListener('click', () => {
        modalMainContent.style.display = 'none';
        celebrateBox.style.display = 'block';
        triggerConfettiBurst(true);
    });

    // 6. CONFETTI BURST FUNCTION
    function triggerConfettiBurst(isBig) {
        const count = isBig ? 120 : 40;
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = Math.random() * 10 + 6 + 'px';
            confetti.style.height = Math.random() * 10 + 6 + 'px';
            confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 70%)`;
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            confetti.style.left = '50vw';
            confetti.style.top = '50vh';
            confetti.style.zIndex = '2000';
            confetti.style.pointerEvents = 'none';

            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * (isBig ? 15 : 8) + 4;
            const vx = Math.cos(angle) * velocity;
            let vy = Math.sin(angle) * velocity;

            document.body.appendChild(confetti);

            let opacity = 1;
            let posX = window.innerWidth / 2;
            let posY = window.innerHeight / 2;

            const timer = setInterval(() => {
                posX += vx;
                posY += vy;
                vy += 0.3; // gravity
                opacity -= 0.015;

                confetti.style.left = posX + 'px';
                confetti.style.top = posY + 'px';
                confetti.style.opacity = opacity;

                if (opacity <= 0) {
                    clearInterval(timer);
                    confetti.remove();
                }
            }, 16);
        }
    }

    // 7. CUSTOMIZER DRAWER
    customizeBtn.addEventListener('click', () => {
        customizerModal.classList.add('active');
        updateShareLink();
    });

    closeCustomizer.addEventListener('click', () => {
        customizerModal.classList.remove('active');
    });

    customForm.addEventListener('input', () => {
        recipientNameDisplay.textContent = customNameInput.value || 'My Love';
        loveMessageDisplay.textContent = customMsgInput.value || 'You make my world brighter every day...';
        updateShareLink();
    });

    function updateShareLink() {
        const baseUrl = window.location.origin + window.location.pathname;
        const nameVal = encodeURIComponent(customNameInput.value.trim());
        const msgVal = encodeURIComponent(customMsgInput.value.trim());
        const fullUrl = `${baseUrl}?name=${nameVal}&msg=${msgVal}`;
        generatedLinkBox.textContent = fullUrl;
    }

    copyLinkBtn.addEventListener('click', () => {
        const textToCopy = generatedLinkBox.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
            copyLinkBtn.textContent = '✅ Copied!';
            setTimeout(() => copyLinkBtn.textContent = '📋 Copy Link', 2000);
        });
    });
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});