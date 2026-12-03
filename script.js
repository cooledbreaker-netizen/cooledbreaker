const correctPassword = "ASHELYANGELO";

/* =========================================================
   WEB AUDIO SYNTHESIZED PAPER-TURN & SPARKLE FOLEY
   ========================================================= */
function playPaperFlipSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 0.22;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            const env = Math.sin((i / bufferSize) * Math.PI);
            data[i] = (Math.random() * 2 - 1) * env * 0.14;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1100, ctx.currentTime);
        filter.Q.setValueAtTime(1.2, ctx.currentTime);

        noise.connect(filter);
        filter.connect(ctx.destination);
        noise.start();
    } catch (_) {}
}

/* =========================================================
   AMBIENT FLOATING GOLD / ROSE BOKEH PARTICLES
   ========================================================= */
let particleMode = "gold";

(function initAmbientParticles() {
    const canvas = document.getElementById("ambientParticles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    });

    const particles = Array.from({ length: 38 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.15 - Math.random() * 0.38,
        alpha: 0.2 + Math.random() * 0.45
    }));

    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = particleMode === "rose"
                ? `rgba(212, 108, 130, ${p.alpha})`
                : `rgba(226, 192, 141, ${p.alpha})`;
            ctx.fill();
        }
        requestAnimationFrame(draw);
    }
    draw();
})();

/* =========================================================
   SCREEN 1: 3D TILT VIEWFINDER + PASSWORD CHECK
   ========================================================= */
(function initViewfinderTilt() {
    const vf = document.getElementById("viewfinderTilt");
    if (!vf) return;
    vf.addEventListener("mousemove", (e) => {
        const rect = vf.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) / 35;
        const dy = (e.clientY - rect.top - rect.height / 2) / 35;
        vf.style.transform = `perspective(900px) rotateX(${-dy}deg) rotateY(${dx}deg)`;
    });
    vf.addEventListener("mouseleave", () => {
        vf.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
})();

function checkPassword() {
    const input = document.getElementById("passwordInput").value.trim().toUpperCase();
    const errorMessage = document.getElementById("errorMessage");
    const box = document.getElementById("passwordBox");

    if (input === correctPassword) {
        errorMessage.textContent = "";
        document.getElementById("passwordScreen").classList.add("hidden");
        document.getElementById("musicScreen").classList.remove("hidden");
    } else {
        errorMessage.textContent = "Incorrect access key. Try again, love.";
        box.classList.remove("shake");
        void box.offsetWidth;
        box.classList.add("shake");
    }
}

document.getElementById("passwordInput").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        checkPassword();
    }
});

/* =========================================================
   SCREEN 2 & GLOBAL AUDIO + VOICEOVER CROSSFADE
   ========================================================= */
let isPlaying = false;
let activeMusicTrack = "first";

function getCurrentActiveSong() {
    return activeMusicTrack === "second"
        ? document.getElementById("secondSong")
        : document.getElementById("bgSong");
}

function toggleSong() {
    const song = getCurrentActiveSong();
    const playBtn = document.getElementById("playSongBtn");
    const status = document.getElementById("musicStatus");
    const continueBtn = document.getElementById("continueBtn");
    const vinyl = document.getElementById("vinylDisc");
    const tonearm = document.getElementById("tonearmAssembly");
    const eq = document.getElementById("musicEq");

    if (!isPlaying) {
        song.play().then(() => {
            isPlaying = true;
            playBtn.textContent = "❚❚ LIFT THE NEEDLE";
            status.textContent = "Spinning for you...";
            continueBtn.classList.remove("hidden");
            vinyl.classList.add("spinning");
            tonearm.classList.add("engaged");
            eq.classList.add("active");
        }).catch(() => {
            status.textContent = "Tap again to allow audio playback.";
        });
    } else {
        song.pause();
        isPlaying = false;
        playBtn.textContent = "▶ DROP THE NEEDLE";
        status.textContent = "Record paused.";
        vinyl.classList.remove("spinning");
        tonearm.classList.remove("engaged");
        eq.classList.remove("active");
    }
}

function toggleGlobalMusic() {
    const song = getCurrentActiveSong();
    const floatBtn = document.getElementById("floatPlayBtn");
    const deskBtn = document.getElementById("deskMusicToggleBtn");

    if (song.paused) {
        song.play().then(() => {
            isPlaying = true;
            if (floatBtn) floatBtn.textContent = "❚❚";
            if (deskBtn) deskBtn.textContent = "❚❚";
        }).catch(() => {});
    } else {
        song.pause();
        isPlaying = false;
        if (floatBtn) floatBtn.textContent = "▶";
        if (deskBtn) deskBtn.textContent = "▶";
    }
}

function setGlobalVolume(val) {
    const song = getCurrentActiveSong();
    if (song) song.volume = parseFloat(val);
}

function toggleDeskMusic() {
    toggleGlobalMusic();
}

function fadeAudioVolume(audioEl, targetVolume, durationMs, onComplete) {
    const steps = 30;
    const stepTime = durationMs / steps;
    const startVolume = audioEl.volume;
    const delta = (targetVolume - startVolume) / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
        currentStep++;
        const nextVol = startVolume + delta * currentStep;
        audioEl.volume = Math.max(0, Math.min(1, nextVol));

        if (currentStep >= steps) {
            clearInterval(timer);
            audioEl.volume = Math.max(0, Math.min(1, targetVolume));
            if (onComplete) onComplete();
        }
    }, stepTime);

    return timer;
}

let isVoiceStarted = false;
let voiceTimerInterval = null;

function formatTime(sec) {
    if (isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function playVoiceLetter() {
    const firstSong = document.getElementById("bgSong");
    const secondSong = document.getElementById("secondSong");
    const voiceMsg = document.getElementById("voiceMessage");
    const playIcon = document.getElementById("voicePillPlayIcon");
    const subText = document.getElementById("voicePillSub");
    const waveform = document.getElementById("voiceWaveform");
    const timerEl = document.getElementById("voiceTimer");

    if (isVoiceStarted) {
        if (voiceMsg.paused) {
            voiceMsg.play();
            playIcon.textContent = "❚❚";
            subText.textContent = "Listening to Angelo's voice... ♥";
            waveform.classList.add("active");
        } else {
            voiceMsg.pause();
            playIcon.textContent = "▶";
            subText.textContent = "Voice paused — tap to resume";
            waveform.classList.remove("active");
        }
        return;
    }

    isVoiceStarted = true;
    activeMusicTrack = "second";
    isPlaying = true;
    document.getElementById("deskMusicToggleBtn").textContent = "❚❚";

    if (!firstSong.paused) {
        fadeAudioVolume(firstSong, 0, 3000, () => {
            firstSong.pause();
            firstSong.currentTime = 0;
        });
    }

    secondSong.volume = 0;
    secondSong.play().then(() => {
        fadeAudioVolume(secondSong, 0.22, 3200);
    }).catch(() => {});

    voiceMsg.volume = 1;
    voiceMsg.play().then(() => {
        playIcon.textContent = "❚❚";
        subText.textContent = "Listening to Angelo's voice... ♥";
        waveform.classList.add("active");

        clearInterval(voiceTimerInterval);
        voiceTimerInterval = setInterval(() => {
            timerEl.textContent = formatTime(voiceMsg.currentTime);
        }, 500);
    }).catch(() => {
        subText.textContent = "Drop voice.m4a into your folder to hear your recording!";
        isVoiceStarted = false;
    });

    voiceMsg.onended = function() {
        isVoiceStarted = false;
        clearInterval(voiceTimerInterval);
        playIcon.textContent = "↻";
        subText.textContent = "Replay voice note ♥";
        waveform.classList.remove("active");
        fadeAudioVolume(secondSong, 0.85, 2500);
    };
}

/* =========================================================
   SCREEN TRANSITIONS + LIVE LOVE CLOCK + CANDLE WISH
   ========================================================= */
let loveClockInterval = null;

function showBirthdayScreen() {
    particleMode = "rose";
    document.getElementById("musicScreen").classList.add("hidden");
    document.getElementById("birthdayScreen").classList.remove("hidden");
    document.getElementById("floatingAudioBar").classList.remove("hidden");
}

function showSecondBirthdayScreen() {
    particleMode = "gold";
    document.getElementById("birthdayScreen").classList.add("hidden");
    document.getElementById("secondBirthdayScreen").classList.remove("hidden");

    const start = new Date("2026-05-01T00:00:00");
    const clockEl = document.getElementById("liveLoveClock");

    function updateClock() {
        const now = new Date();
        const diff = Math.max(0, now - start);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        if (clockEl) {
            clockEl.textContent = `${days}d · ${hrs}h · ${mins}m · ${secs}s ♥`;
        }
    }

    updateClock();
    clearInterval(loveClockInterval);
    loveClockInterval = setInterval(updateClock, 1000);
}

let candleBlown = false;
function blowOutCandle() {
    if (candleBlown) return;
    candleBlown = true;
    document.getElementById("candleFlame").classList.add("blown-out");
    document.getElementById("candleSmoke").classList.add("rising");
    document.getElementById("candlePrompt").textContent = "✨ May every wish you hold come true, Ashely ♥ ✨";
}

function showMemoryBookScreen() {
    document.getElementById("secondBirthdayScreen").classList.add("hidden");
    document.getElementById("memoryBookScreen").classList.remove("hidden");
}

/* =========================================================
   SCREEN 5: 5-PAGE MEMORY BOOK (WITH IMAGE + SWIPE SUPPORT)
   ========================================================= */
const bookPages = [
    {
        image: "photo1.jfif",
        photoLabel: "Photo 1",
        caption: "Memory #1",
        description: "One of my favorite mirror selfies of us. Even in the simplest moments, being next to you makes everything feel effortless and right. I still catch myself smiling every time I look back at this photo."
    },
    {
        image: "photo2.jfif",
        photoLabel: "Photo 2",
        caption: "Memory #2",
        description: "No posed smiles needed—just us being completely ourselves and laughing until we couldn't even keep a straight face for the camera. Moments like this are why I never get tired of hanging out with you."
    },
    {
        image: "photo3.jfif",
        photoLabel: "Photo 3",
        caption: "Memory #3",
        description: "Honestly, I still get caught off guard by how effortlessly gorgeous you look in every single frame. Having you right next to me is easily my favorite flex"
    },
    {
        image: "photo4.jfif",
        photoLabel: "Photo 4",
        caption: "Memory #4",
        description: "Out of everything I've worked hard for, having you look at me like this will always be my biggest win. Thank you for standing by me through all the late nights, stress, and dreams we're still chasing."
    },
    {
        image: "photo5.jfif",
        photoLabel: "Photo 5",
        caption: "Memory #5",
        description: "No matter how many miles sit between us on ordinary days, photos like this remind me how close you always feel. Thank you for being my peace, my favorite person, and my best memory. Here's to every chapter waiting for us next."
    }
];

let currentPageIndex = 0;
let isTurning = false;
let isBookOpen = false;
let isScrapbookOpened = false;

function renderPhotoMarkup(pageData) {
    if (pageData.image) {
        return `<img src="${pageData.image}" alt="${pageData.caption}">`;
    }
    return `<span>${pageData.photoLabel}</span>`;
}

function openMemoryBook() {
    if (isBookOpen) return;
    isBookOpen = true;
    playPaperFlipSound();

    const bookOpen = document.getElementById("bookOpen");
    const pageControls = document.getElementById("pageControls");

    renderPage(0);

    bookOpen.classList.remove("is-closed");
    bookOpen.classList.add("is-opening");

    setTimeout(() => {
        bookOpen.classList.remove("is-opening");
        bookOpen.classList.add("is-opened");
        pageControls.classList.remove("hidden");
    }, 1050);
}

function buildLeftHTML(pageData) {
    return `
        <div class="single-polaroid">
            <div class="polaroid-washi"></div>
            <div class="photo-slot">${renderPhotoMarkup(pageData)}</div>
            <p class="polaroid-caption">${pageData.caption}</p>
        </div>
    `;
}

function buildRightHTML(index) {
    const pageData = bookPages[index];
    return `
        <div class="story-content">
            <p class="page-number">PAGE ${index + 1} OF ${bookPages.length}</p>
            <div class="story-divider"></div>
            <p class="story-text">${pageData.description}</p>
            <p class="story-sign">♥</p>
        </div>
    `;
}

function renderPage(index) {
    const pageData = bookPages[index];
    document.getElementById("pagePhotoSlot").innerHTML = renderPhotoMarkup(pageData);
    document.getElementById("pageCaption").textContent = pageData.caption;
    document.getElementById("pageDescription").textContent = pageData.description;
    document.getElementById("pageIndicator").textContent = `PAGE ${index + 1} OF ${bookPages.length}`;

    const dots = bookPages.map((_, i) => (i === index ? "●" : "○")).join(" ");
    document.getElementById("pageDots").textContent = dots;

    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");

    prevBtn.disabled = index === 0;
    nextBtn.disabled = false;
    nextBtn.textContent = index === bookPages.length - 1 ? "OPEN LETTER ♥" : "NEXT →";
}

function turnPage(direction) {
    if (isTurning) return;

    if (direction > 0 && currentPageIndex === bookPages.length - 1) {
        openFloralScrapbookScreen();
        return;
    }

    const nextIndex = currentPageIndex + direction;
    if (nextIndex < 0 || nextIndex >= bookPages.length) return;

    isTurning = true;
    playPaperFlipSound();

    const flipSheet = document.getElementById("flipSheet");
    const flipFront = document.getElementById("flipFront");
    const flipBack = document.getElementById("flipBack");

    if (direction > 0) {
        flipFront.innerHTML = buildRightHTML(currentPageIndex);
        flipBack.innerHTML = buildLeftHTML(bookPages[nextIndex]);

        document.getElementById("pageDescription").textContent = bookPages[nextIndex].description;
        document.getElementById("pageIndicator").textContent = `PAGE ${nextIndex + 1} OF ${bookPages.length}`;

        flipSheet.classList.remove("flip-prev");
        void flipSheet.offsetWidth;
        flipSheet.classList.add("flip-next");
    } else {
        flipFront.innerHTML = buildRightHTML(nextIndex);
        flipBack.innerHTML = buildLeftHTML(bookPages[currentPageIndex]);

        document.getElementById("pagePhotoSlot").innerHTML = renderPhotoMarkup(bookPages[nextIndex]);
        document.getElementById("pageCaption").textContent = bookPages[nextIndex].caption;

        flipSheet.classList.remove("flip-next");
        void flipSheet.offsetWidth;
        flipSheet.classList.add("flip-prev");
    }

    setTimeout(() => {
        currentPageIndex = nextIndex;
        renderPage(currentPageIndex);
        flipSheet.classList.remove("flip-next", "flip-prev");
        isTurning = false;
    }, 780);
}

/* TOUCH SWIPE ON MEMORY BOOK */
(function initBookSwipe() {
    const book = document.getElementById("bookOpen");
    if (!book) return;
    let touchStartX = 0;
    book.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    book.addEventListener("touchend", (e) => {
        if (!isBookOpen) return;
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (dx < -45) turnPage(1);
        if (dx > 45) turnPage(-1);
    }, { passive: true });
})();

/* =========================================================
   SCREEN 6: BLOOMING FLORAL ENVELOPE & SCRAPBOOK DESK
   ========================================================= */
function openFloralScrapbookScreen() {
    if (isTurning || isScrapbookOpened) return;
    isTurning = true;
    isScrapbookOpened = true;

    const memoryScreen = document.getElementById("memoryBookScreen");
    const floralScreen = document.getElementById("floralScrapbookScreen");
    const flipSheet = document.getElementById("flipSheet");

    flipSheet.classList.remove("flip-next", "flip-prev");
    document.getElementById("floatingAudioBar").classList.add("hidden");

    if (floralScreen) {
        memoryScreen.classList.add("hidden");
        floralScreen.classList.remove("hidden");
    }

    isTurning = false;
}

let isBloomingNow = false;

function triggerFloralBloom() {
    if (isBloomingNow) return;
    isBloomingNow = true;
    playPaperFlipSound();

    const waxSeal = document.getElementById("kraftWaxSeal");
    const flap = document.getElementById("kraftFlap");
    const bouquetPeek = document.getElementById("envelopeBouquetPeek");
    const burstLayer = document.getElementById("bouquetBurstLayer");
    const bloomStage = document.getElementById("bloomStage");
    const scrapbookDesk = document.getElementById("scrapbookDesk");

    waxSeal.classList.add("broken");
    flap.classList.add("open");

    setTimeout(() => {
        bouquetPeek.classList.add("rise");
    }, 350);

    setTimeout(() => {
        burstLayer.classList.add("blooming");
    }, 750);

    setTimeout(() => {
        scrapbookDesk.classList.remove("hidden");
        initScratchCards();
    }, 1750);

    setTimeout(() => {
        bloomStage.classList.add("fade-away");
    }, 2150);

    setTimeout(() => {
        bloomStage.classList.add("hidden");
    }, 3000);
}

/* SCRATCH CARDS WITH 55% AUTO-REVEAL */
function initScratchCards() {
    const canvases = document.querySelectorAll(".scratch-canvas");

    canvases.forEach((canvas) => {
        const ctx = canvas.getContext("2d");
        const w = canvas.width;
        const h = canvas.height;

        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#d8d4ce");
        grad.addColorStop(0.5, "#beb9b2");
        grad.addColorStop(1, "#cfc9c2");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = "#5c534c";
        ctx.font = "italic 22px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Scratch me", w / 2, h / 2);

        let scratching = false;
        let strokes = 0;

        function scratchAt(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            const scaleX = w / rect.width;
            const scaleY = h / rect.height;
            const x = (clientX - rect.left) * scaleX;
            const y = (clientY - rect.top) * scaleY;

            ctx.globalCompositeOperation = "destination-out";
            ctx.beginPath();
            ctx.arc(x, y, 24, 0, Math.PI * 2);
            ctx.fill();

            strokes++;
            if (strokes > 28 && !canvas.classList.contains("revealed")) {
                canvas.classList.add("revealed");
            }
        }

        canvas.addEventListener("mousedown", (e) => {
            scratching = true;
            scratchAt(e.clientX, e.clientY);
        });
        window.addEventListener("mouseup", () => {
            scratching = false;
        });
        canvas.addEventListener("mousemove", (e) => {
            if (scratching) scratchAt(e.clientX, e.clientY);
        });

        canvas.addEventListener("touchstart", (e) => {
            scratching = true;
            const touch = e.touches[0];
            scratchAt(touch.clientX, touch.clientY);
        }, { passive: true });
        canvas.addEventListener("touchmove", (e) => {
            if (!scratching) return;
            const touch = e.touches[0];
            scratchAt(touch.clientX, touch.clientY);
        }, { passive: true });
        canvas.addEventListener("touchend", () => {
            scratching = false;
        });
    });
}

/* "OPEN WHEN..." KEEPSAKE NOTES */
const keepsakeNotes = [
    {
        tag: "OPEN WHEN YOU MISS ME",
        body: "Look up at the same sky we share between Davao and Antique. No matter how many miles sit between us right now, my heart is always right beside yours."
    },
    {
        tag: "OPEN WHEN YOU HAD A LONG DAY",
        body: "Take one slow deep breath, rest your shoulders, and remember how proud I am of everything you carry and everything you are becoming."
    },
    {
        tag: "OPEN WHEN YOU NEED A SMILE",
        body: "Just a quick reminder that out of billions of people in this world, you are my favorite person to talk to, laugh with, and love every single day."
    }
];

function openKeepsakeNote(index) {
    playPaperFlipSound();
    const note = keepsakeNotes[index];
    document.getElementById("keepsakeTag").textContent = note.tag;
    document.getElementById("keepsakeBody").textContent = note.body;
    document.getElementById("keepsakeModal").classList.remove("hidden");
}

function closeKeepsakeModal() {
    document.getElementById("keepsakeModal").classList.add("hidden");
}

function backFromScrapbookToBook() {
    const voiceMsg = document.getElementById("voiceMessage");
    if (!voiceMsg.paused) {
        voiceMsg.pause();
    }

    document.getElementById("floralScrapbookScreen").classList.add("hidden");
    document.getElementById("memoryBookScreen").classList.remove("hidden");
    document.getElementById("floatingAudioBar").classList.remove("hidden");

    const bloomStage = document.getElementById("bloomStage");
    bloomStage.classList.remove("hidden", "fade-away");
    document.getElementById("kraftWaxSeal").classList.remove("broken");
    document.getElementById("kraftFlap").classList.remove("open");
    document.getElementById("envelopeBouquetPeek").classList.remove("rise");
    document.getElementById("bouquetBurstLayer").classList.remove("blooming");
    document.getElementById("scrapbookDesk").classList.add("hidden");

    isScrapbookOpened = false;
    isBloomingNow = false;
    isTurning = false;
    renderPage(currentPageIndex);
}

function openPhotoModal() {
    if (!isBookOpen || isTurning || isScrapbookOpened) return;

    const pageData = bookPages[currentPageIndex];
    const modal = document.getElementById("photoModal");
    const frame = document.getElementById("modalPhotoFrame");
    const caption = document.getElementById("modalCaption");

    frame.innerHTML = renderPhotoMarkup(pageData);
    caption.textContent = pageData.caption;
    modal.classList.remove("hidden");
}

function closePhotoModal() {
    document.getElementById("photoModal").classList.add("hidden");
}

/* =========================================================
   SCREEN 7: POST-CREDITS SCENE & BOARDING PASS STAMP
   ========================================================= */
function playTicketStampSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.14);
        gain.gain.setValueAtTime(0.32, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
    } catch (_) {}
}

function openCreditsFinale() {
    playPaperFlipSound();
    particleMode = "gold";

    document.getElementById("floralScrapbookScreen").classList.add("hidden");
    document.getElementById("floatingAudioBar").classList.remove("hidden");

    const finale = document.getElementById("creditsFinaleScreen");
    finale.classList.remove("hidden");
    finale.scrollTop = 0;

    // Restart rolling credits cleanly from the bottom
    const track = document.getElementById("creditsRollTrack");
    if (track) {
        track.style.animation = "none";
        void track.offsetWidth;
        track.style.animation = "";
    }
}

function stampBoardingPass() {
    const stamp = document.getElementById("bpStamp");
    const btn = document.getElementById("bpStampBtn");
    const hint = document.getElementById("creditsHint");

    if (!stamp.classList.contains("stamped")) {
        playTicketStampSound();
        stamp.classList.add("stamped");
        btn.textContent = "TICKET STAMPED · READY FOR SIBALOM ♥";
        btn.classList.add("is-done");
        hint.textContent = "Screenshot this stamped ticket and send it to Angelo ♥";
    }
}

function backToScrapbookDesk() {
    document.getElementById("creditsFinaleScreen").classList.add("hidden");
    document.getElementById("floatingAudioBar").classList.add("hidden");
    document.getElementById("floralScrapbookScreen").classList.remove("hidden");
}

function replayEntireArchive() {
    location.reload();
}