/*!
 * =========================================================
 * Nikhil Sahni XP Portfolio — script.js
 * © 2025 Nikhil Sahni. All Rights Reserved.
 *
 * Protected under Creative Commons CC BY-NC-ND 4.0
 * You may NOT copy, reuse, or redistribute this code.
 * https://creativecommons.org/licenses/by-nc-nd/4.0/
 * =========================================================
 */
// State variables
let bootScreenTimer;
let isMobile = window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

// DOM Elements
const desktop = document.getElementById('desktop');
const windowLayer = document.getElementById('window-layer');
const taskbarApps = document.getElementById('taskbar-apps');
const startMenu = document.getElementById('start-menu');

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // --- Security Layer: Protect Portfolio Assets ---
    const protectContent = () => {
        // Disable Right-Click
        document.addEventListener('contextmenu', (e) => e.preventDefault());

        // Disable F12, Ctrl+U, Ctrl+S, Ctrl+Shift+I, etc.
        window.addEventListener('keydown', (e) => {
            if (
                e.keyCode === 123 || // F12
                (e.ctrlKey && e.shiftKey && e.keyCode === 73) || // Ctrl+Shift+I (Inspect)
                (e.ctrlKey && e.shiftKey && e.keyCode === 74) || // Ctrl+Shift+J (Console)
                (e.ctrlKey && e.keyCode === 85) || // Ctrl+U (View Source)
                (e.ctrlKey && e.keyCode === 83) || // Ctrl+S (Save Page)
                (e.metaKey && e.altKey && e.keyCode === 73) // Cmd+Opt+I (Safari Inspect)
            ) {
                e.preventDefault();
                return false;
            }
        });

        // Console Warning
        console.log("%cSTOP!", "color: red; font-family: sans-serif; font-size: 4.5em; font-weight: bolder; text-shadow: #000 1px 1px;");
        console.log("%cThis is a protected portfolio. Copying, redistribution, or unauthorized use of this codebase is strictly prohibited under the CC BY-NC-ND 4.0 License.", "color: gray; font-family: sans-serif; font-size: 1.2em; font-weight: bold;");
    };
    protectContent();

    startClock();

    // Show balloon on load
    setTimeout(() => showBalloon(null, null, true), 3000);

    // Info icon
    const infoIcon = document.getElementById('info-icon');
    if (infoIcon) {
        infoIcon.addEventListener('click', (e) => {
            showBalloon();
        });
    }

    // Balloon close
    const closeBtn = document.querySelector('.balloon__close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            hideBalloon();
        });
    }
});

window.addEventListener('resize', () => {
    isMobile = window.innerWidth < 768;
    // Handle maximized state updates or fixed positioning if needed
});

function login() {
    if (typeof goToXpPage === 'function') goToXpPage('desktop');
    else window.location.href = 'desktop';
}

function showLogoffAnimation(redirectUrl, message) {
    const overlay = document.createElement('div');
    overlay.className = 'logoff-overlay';

    const charWrap = document.createElement('div');
    charWrap.className = 'logoff-char-wrap';

    // Static base character with built-in speech bubble
    const charImg = document.createElement('img');
    charImg.className = 'logoff-character';
    charImg.src = 'assets/images/human.png';

    // Animated waving hand overlay (sits on arm tip, rotates from wrist)
    const handImg = document.createElement('img');
    handImg.className = 'logoff-hand';
    handImg.src = 'assets/images/hand.png';

    // Speech bubble container — overflow:hidden clips the marquee
    const bubbleText = document.createElement('div');
    bubbleText.className = 'logoff-bubble-text';

    // Marquee inner element — scrolls right → left via JS
    const marqueeTxt = document.createElement('div');
    marqueeTxt.className = 'logoff-marquee';
    marqueeTxt.innerText = message;

    bubbleText.appendChild(marqueeTxt);
    charWrap.appendChild(charImg);
    charWrap.appendChild(handImg);
    charWrap.appendChild(bubbleText);
    overlay.appendChild(charWrap);
    document.body.appendChild(overlay);

    // Redirect after fixed delay (longer for longer messages)
    const redirectDelay = message.length > 40 ? 8000 : 5500;
    setTimeout(() => {
        if (typeof goToXpPage === 'function') goToXpPage(redirectUrl);
        else window.location.href = redirectUrl;
    }, redirectDelay);

    // Start marquee after layout is ready
    setTimeout(() => {
        const containerW = bubbleText.offsetWidth;
        const textW = marqueeTxt.offsetWidth;
        const totalTravel = containerW + textW;
        const SPEED_PX_PER_SEC = 70;
        const DURATION = (totalTravel / SPEED_PX_PER_SEC) * 1000;

        let startTime = null;
        // Animate marquee via left property
        function tick(ts) {
            if (!startTime) startTime = ts;
            const progress = ((ts - startTime) % DURATION) / DURATION;
            marqueeTxt.style.left = (containerW - progress * totalTravel) + 'px';
            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }, 200);
}

function logOff() {
    showLogoffAnimation('login', 'Hi, thank you for visiting! 👋');
}

function restart() {
    showLogoffAnimation('./', 'Thank you for visiting! Please mail for any query: nikhilsahni240@gmail.com');
}

function selectIcon(iconEl) {
    document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
    iconEl.classList.add('selected');
    
    // Mobile devices struggle with native ondblclick.
    // In mobile view, tapping an icon should immediately open the app.
    if (isMobile) {
        let winName = iconEl.getAttribute('data-window');
        if (winName) {
            openWindow(winName);
        }
    }
}

// Window Management
let highestZIndex = 100;
let openWindows = {};

const appIcons = {
    'resume': 'assets/icon/resume.webp',
    'projects': 'assets/icon/projects.webp',
    'about': 'assets/icon/about.webp',
    'contact': 'assets/icon/contact.webp',
    'pinball': 'assets/icon/pinball.webp',
    'cmd': 'assets/icon/cmd.webp',
    'mediaPlayer': 'assets/icon/mediaPlayer.webp',
    'paint': 'assets/icon/paint.webp',
    'images': 'assets/icon/photos.webp',
    'musicplayer': 'assets/icon/music.webp',
    'doom': 'assets/icon/doom.webp'
};

const appTitles = {
    'resume': 'My Resume',
    'projects': 'My Projects',
    'about': 'About Me',
    'contact': 'Contact Me',
    'pinball': '3D Pinball',
    'cmd': 'Command Prompt',
    'mediaPlayer': 'Windows Media Player',
    'paint': 'Paint',
    'images': 'Image Viewer',
    'musicplayer': 'Music Player',
    'doom': 'DOOM (1993)'
};

const contentMap = {
    'musicplayer': `
        <div class="music-player-container">
            <div class="mp-status-standalone" id="mp-status-display" title="Click to toggle Loop setting">Vol: 100% | Loop: Off (Click to change)</div>
            <div class="mp-inner">
                <div class="mp-art-wrapper" id="mp-art-wrapper">
                    <div class="eq-container">
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                        <div class="eq-bar"></div>
                    </div>
                    <div class="mp-art-text">
                        <span id="mp-track-title">Loading...</span>
                        <span class="mp-art-subtext" id="mp-track-artist">Select a track</span>
                    </div>
                </div>
                <div class="mp-wheel-scale-wrapper">
                    <div class="button-controls"><div class="btn-overlay"><div class="play-btn-shadow"></div><div class="play-btn interactive"><div class="play-btn-overlay"><div class="play-icon"><svg width="48" height="31" viewBox="0 0 48 31" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#filter0_diii_0_1)"><path d="M2 25.7434V3.31956C2 1.81294 3.60276 0.847294 4.93472 1.55143L26.5854 12.9969C28.0194 13.7551 28.0019 15.8153 26.5551 16.5489L4.9045 27.5272C3.57407 28.2018 2 27.2351 2 25.7434Z" fill="#1E1E1E"></path></g><g filter="url(#filter1_diii_0_1)"><path d="M40 26V3C40 1.89543 40.8954 1 42 1H44C45.1046 1 46 1.89543 46 3V26C46 27.1046 45.1046 28 44 28H42C40.8954 28 40 27.1046 40 26Z" fill="#1E1E1E"></path></g><g filter="url(#filter2_diii_0_1)"><path d="M30 26V3C30 1.89543 30.8954 1 32 1H34C35.1046 1 36 1.89543 36 3V26C36 27.1046 35.1046 28 34 28H32C30.8954 28 30 27.1046 30 26Z" fill="#1E1E1E"></path></g><defs><filter id="filter0_diii_0_1" x="0" y="0.316406" width="29.6504" height="30.4297" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1"></feGaussianBlur><feComposite in2="hardAlpha" operator="out"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"></feColorMatrix><feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_0_1"></feBlend><feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_0_1" result="shape"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.45 0"></feColorMatrix><feBlend mode="normal" in2="shape" result="effect2_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="-2"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.46 0"></feColorMatrix><feBlend mode="normal" in2="effect2_innerShadow_0_1" result="effect3_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dx="1" dy="4"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.26 0"></feColorMatrix><feBlend mode="normal" in2="effect3_innerShadow_0_1" result="effect4_innerShadow_0_1"></feBlend></filter><filter id="filter1_diii_0_1" x="38" y="0" width="10" height="31" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1"></feGaussianBlur><feComposite in2="hardAlpha" operator="out"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"></feColorMatrix><feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_0_1"></feBlend><feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_0_1" result="shape"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.45 0"></feColorMatrix><feBlend mode="normal" in2="shape" result="effect2_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="-2"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.46 0"></feColorMatrix><feBlend mode="normal" in2="effect2_innerShadow_0_1" result="effect3_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dx="1" dy="4"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.26 0"></feColorMatrix><feBlend mode="normal" in2="effect3_innerShadow_0_1" result="effect4_innerShadow_0_1"></feBlend></filter><filter id="filter2_diii_0_1" x="28" y="0" width="10" height="31" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1"></feGaussianBlur><feComposite in2="hardAlpha" operator="out"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0"></feColorMatrix><feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_0_1"></feBlend><feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_0_1" result="shape"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.45 0"></feColorMatrix><feBlend mode="normal" in2="shape" result="effect2_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="-2"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.46 0"></feColorMatrix><feBlend mode="normal" in2="effect2_innerShadow_0_1" result="effect3_innerShadow_0_1"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dx="1" dy="4"></feOffset><feGaussianBlur stdDeviation="0.5"></feGaussianBlur><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"></feComposite><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.26 0"></feColorMatrix><feBlend mode="normal" in2="effect3_innerShadow_0_1" result="effect4_innerShadow_0_1"></feBlend></filter></defs></svg></div></div></div><div class="skip-left interactive"><svg width="40" height="25" viewBox="0 0 40 25" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#filter0_diii_prev)"><path fill-rule="evenodd" clip-rule="evenodd" d="M7 9.79778V3C7 1.89543 6.10457 1 5 1H4C2.89543 1 2 1.89543 2 3V20C2 21.1046 2.89543 22 4 22H5C6.10457 22 7 21.1046 7 20V12.8382C7.10701 12.9288 7.22633 13.0104 7.35802 13.0809L21.0553 20.4218C22.3876 21.1359 24 20.1706 24 18.659V14.4969L35.0552 20.4218C36.3876 21.1359 38 20.1706 38 18.659V4.27693C38 2.78036 36.4166 1.81399 35.0856 2.49818L24 8.1969V4.27693C24 2.78036 22.4166 1.81399 21.0856 2.49818L7.38835 9.53942C7.24473 9.6133 7.11519 9.70026 7 9.79778Z" fill="#1E1E1E"></path></g></svg></div><div class="skip-right interactive"><svg width="40" height="25" viewBox="0 0 40 25" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#filter0_diii_prev)"><path fill-rule="evenodd" clip-rule="evenodd" d="M33 13.2022V20C33 21.1046 33.8954 22 35 22H36C37.1046 22 38 21.1046 38 20V3C38 1.89543 37.1046 1 36 1H35C33.8954 1 33 1.89543 33 3V10.1618C32.893 10.0712 32.7737 9.98964 32.642 9.91906L18.9447 2.5782C17.6124 1.86415 16 2.82937 16 4.341V8.50312L4.94475 2.5782C3.61241 1.86415 2 2.82937 2 4.341V18.7231C2 20.2196 3.58339 21.186 4.91438 20.5018L16 14.8031V18.7231C16 20.2196 17.5834 21.186 18.9144 20.5018L32.6116 13.4606C32.7553 13.3867 32.8848 13.2997 33 13.2022Z" fill="#1E1E1E"></path></g></svg></div><div class="volume-controls"><div class="vol-down interactive"><svg width="28" height="24" viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#filter0_dii_1685_2644)"><path d="M4.5 1.5L27.5 1.5C28.6046 1.5 29.5 2.39543 29.5 3.5L29.5 5.5C29.5 6.60457 28.6046 7.5 27.5 7.5L4.5 7.5C3.39543 7.5 2.5 6.60457 2.5 5.5L2.5 3.5C2.5 2.39543 3.39543 1.5 4.5 1.5Z" fill="#1F1F1F"></path></g></svg></div><div class="vol-up interactive"><svg width="30" height="24" viewBox="0 0 30 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#filter0_dii_1685_2641)"><path fill-rule="evenodd" clip-rule="evenodd" d="M19 11.5V3C19 1.89543 18.1046 1 17 1H15C13.8954 1 13 1.89543 13 3L13 11.5H4.5C3.39543 11.5 2.5 12.3954 2.5 13.5V15.5C2.5 16.6046 3.39543 17.5 4.5 17.5H13L13 26C13 27.1046 13.8954 28 15 28H17C18.1046 28 19 27.1046 19 26V17.5H27.5C28.6046 17.5 29.5 16.6046 29.5 15.5V13.5C29.5 12.3954 28.6046 11.5 27.5 11.5H19Z" fill="#171717"></path></g></svg></div></div></div></div>
            </div>
        </div>
    `,
    'resume': `
        <div class="resume-container">
            <div class="explorer-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item" data-action="save">Save</div>
                        <div class="dropdown-item" data-action="print">Print</div>
                        <div class="dropdown-item" data-action="exit">Exit</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">View</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Help</div>
                    </div>
                </div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <div class="resume-toolbar">
                <button class="resume-btn" data-action="zoom">
                    <div class="resume-btn-icon zoom"></div>
                    <span class="resume-btn-text">Zoom</span>
                </button>
                <button class="resume-btn" data-action="save">
                    <div class="resume-btn-icon save"></div>
                    <span class="resume-btn-text">Save</span>
                </button>
                <div class="nav-btn-sep"></div>
                <button class="resume-btn" data-action="print" id="resume-print-btn">
                    <div class="resume-btn-icon print"></div>
                    <span class="resume-btn-text">Print</span>
                </button>
                <div class="nav-btn-sep"></div>
                <button class="resume-btn" data-action="contact">
                    <div class="resume-btn-icon contact"></div>
                    <span class="resume-btn-text">Contact Me</span>
                </button>
            </div>
            <div class="resume-viewer">
                <div class="resume-frame-wrapper">
                    <div class="resume-pdf-scroll" id="resume-pdf-scroll">
                        <iframe id="resume-frame" class="resume-frame" src="assets/PDF/Nikhil.pdf#toolbar=0&navpanes=0&scrollbar=0&view=FitW"></iframe>
                        <div class="resume-google-mask" id="resume-google-mask"></div>
                    </div>
                </div>
                <div class="resume-mobile-overlay" id="resume-mobile-overlay">
                    <a href="assets/PDF/Nikhil.pdf" target="_blank" class="resume-mobile-link">View Fullscreen ↗</a>
                </div>
                <div class="resume-custom-scrollbar" id="resume-scrollbar">
                    <div class="resume-sb-btn up" id="resume-sb-up"></div>
                    <div class="resume-sb-track" id="resume-sb-track">
                        <div class="resume-sb-thumb" id="resume-sb-thumb"></div>
                    </div>
                    <div class="resume-sb-btn down" id="resume-sb-down"></div>
                </div>
                <div class="resume-not-found hidden">
                    <p>pdf not found please contact <a href="mailto:nikhilsahni240@gmail.com" style="color: #ffcc00; text-decoration: underline;">nikhilsahni240@gmail.com</a> for resume update</p>
                </div>
            </div>
            <div class="resume-statusbar">
                <span>Scroll inside the PDF viewer to navigate pages &nbsp;|&nbsp; Use Save to download PDF</span>
            </div>
        </div>
    `,
    'projects': `
        <div class="pe-window-container">
            <div class="explorer-menubar">
                <div class="menu-item" onclick="toggleExplorerMenu(this)">File
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">New Window</div>
                        <div class="dropdown-item" onclick="closeWindow('projects')">Exit</div>
                    </div>
                </div>
                <div class="menu-item disabled">Edit</div>
                <div class="menu-item disabled">View</div>
                <div class="menu-item disabled">Favorites</div>
                <div class="menu-item disabled">Tools</div>
                <div class="menu-item disabled">Help</div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <!-- Navigation Toolbar -->
            <div class="explorer-nav-toolbar">
                <div class="nav-btn disabled" id="pe-btn-home"><img src="assets/icon/home.webp" class="nav-icon-img">Home</div>
                <div class="nav-btn-sep"></div>
                <div class="nav-btn" id="pe-btn-back"><img src="assets/icon/back.webp" class="nav-icon-img">Back</div>
                <div class="nav-btn" id="pe-btn-forward"><img src="assets/icon/forward.webp" class="nav-icon-img">Forward</div>
                <div class="nav-btn-sep"></div>
                <div class="nav-btn disabled" id="pe-btn-fav"><img src="assets/icon/favorites.webp" class="nav-icon-img">Favorites</div>
                <div class="nav-btn-sep"></div>
                <div class="nav-btn" id="pe-btn-theme"><img src="assets/icon/darkmode.webp" class="nav-icon-img">Light/Dark</div>
            </div>
            <!-- Address Bar -->
            <div class="explorer-address-bar">
                <span class="address-label">Address</span>
                <div class="address-box">
                    <div class="address-progress"></div>
                    <div class="address-icon projects"></div>
                    <input type="text" id="pe-address-input" value="https://www.myprojects.com/" readonly>
                    <img src="assets/icon/tooldropdown.webp" class="address-dropdown-icon">
                </div>
                <div class="go-button-container">
                    <img src="assets/icon/go.webp">
                    <span>Go</span>
                </div>
            </div>
            <!-- Main Content (Dark Theme) -->
            <div class="pe-root" id="pe-root">
                <!-- Sidebar -->
                <div class="pe-sidebar">
                    <div class="pe-brand" style="padding: 20px 0; justify-content: center;">
                        <img class="pe-brand-icon" src="assets/images/MyProjects/logo/logo.png" alt="Logo" style="width: 120px; height: auto;">
                    </div>
                    <div class="pe-nav" id="pe-nav">
                        <!-- Company tabs injected by JS -->
                    </div>
                </div>
                <div class="pe-sidebar-toggle"></div>
                <!-- Main Area -->
                <div class="pe-main">
                    <!-- Top bar with logo, search and social -->
                    <div class="pe-topbar">
                        <!-- Search center -->
                        <div class="pe-search-wrap">
                            <input id="pe-search" type="text" placeholder="Search">
                            <span class="pe-search-icon">&#128269;</span>
                        </div>
                        <!-- Social icons right -->
                        <div class="pe-topbar-social">
                            <a class="pe-social-btn" title="LinkedIn" href="#" onclick="event.preventDefault(); showSocialPopup('linkedin', 'LinkedIn', 'https://linkedin.com/in/nikhilsahni240')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                            </a>
                            <a class="pe-social-btn" title="Instagram" href="#" onclick="event.preventDefault(); showSocialPopup('instagram', 'Instagram', 'https://instagram.com/nikhilsahni240')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                            </a>
                            <a class="pe-social-btn" title="GitHub" href="#" onclick="event.preventDefault(); showSocialPopup('github', 'Github', 'https://github.com/nikhilsahni240')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                            </a>
                        </div>
                    </div>
                    <!-- List View -->
                    <div class="pe-list-view" id="pe-list-view">
                        <div class="pe-grid" id="pe-grid"><!-- cards --></div>
                    </div>
                    <!-- Detail View (hidden by default) -->
                    <div class="pe-detail-view" id="pe-detail-view">
                        <div class="pe-back-bar" id="pe-back-btn">&#9668; Back to projects</div>
                        <div class="pe-detail-inner">
                            <div class="pe-detail-left">
                                <div class="pe-slider-wrap" id="pe-slider-wrap">
                                    <div class="pe-slider-arrow prev" id="pe-prev">&#8249;</div>
                                    <div class="pe-slider-arrow next" id="pe-next">&#8250;</div>
                                </div>
                                <div class="pe-detail-meta" id="pe-detail-meta"></div>
                                <div class="pe-detail-desc" id="pe-detail-desc"></div>
                            </div>
                            <div class="pe-detail-right">
                                <div class="pe-suggested-header">
                                    <span>Suggested</span>
                                    <span class="pe-next-proj" id="pe-next-proj">&#9658; Next Project</span>
                                </div>
                                <div class="pe-suggested-list" id="pe-suggested-list"></div>
                            </div>
                            <div class="pe-detail-right-toggle"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    'about': `
        <div class="explorer-container-new">
            <div class="explorer-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item" onclick="closeWindow(this)">Exit</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Edit</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Undo</div>
                        <div class="dropdown-item disabled">Cut</div>
                        <div class="dropdown-item disabled">Copy</div>
                        <div class="dropdown-item disabled">Paste</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">View</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Toolbars</div>
                        <div class="dropdown-item disabled">Status Bar</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Favorites</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Add to Favorites...</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Tools</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Map Network Drive...</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Help</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Help Topics</div>
                    </div>
                </div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <div class="explorer-nav-toolbar">
                <div class="nav-btn mobile-hamburger-btn" onclick="this.closest('.explorer-container-new').querySelector('.explorer-sidebar-new').classList.toggle('show')">
                    ☰
                </div>
                <div class="nav-btn-sep mobile-hamburger-sep"></div>
                <div class="nav-btn disabled"><img src="assets/icon/back.webp" class="nav-icon-img">Back</div>
                <div class="nav-btn disabled"><img src="assets/icon/forward.webp" class="nav-icon-img">Forward</div>
                <div class="nav-btn-sep"></div>
                <div class="nav-btn"><img src="assets/icon/projects.webp" class="nav-icon-img">My Projects</div>
                <div class="nav-btn"><img src="assets/icon/resume.webp" class="nav-icon-img">My Resume</div>
                <div class="nav-btn-sep"></div>
                <div class="nav-btn disabled"><img src="assets/icon/up.webp" class="nav-icon-img"></div>
            </div>
            <div class="explorer-address-bar">
                <span class="address-label">Address</span>
                <div class="address-box">
                    <div class="address-progress"></div>
                    <div class="address-icon about"></div>
                    <input type="text" value="About Me" readonly>
                    <img src="assets/icon/tooldropdown.webp" class="address-dropdown-icon">
                </div>
                <div class="go-button-container">
                    <img src="assets/icon/go.webp">
                    <span>Go</span>
                </div>
            </div>
            <div class="explorer-body" style="background-image: url('assets/images/aboutbg.webp'); background-repeat: no-repeat; background-position: bottom right; background-attachment: local;">
                <div class="explorer-sidebar-new">
                    <div class="sidebar-section-new">
                        <div class="sidebar-header-new" onclick="toggleSidebarSection(this)">Social Links <span class="chevron"></span></div>
                        <div class="sidebar-content-new">
                            <a href="#" onclick="event.preventDefault(); showSocialPopup('instagram', 'Instagram', 'https://instagram.com/nikhilsahni240')" class="sidebar-item-new"><span class="row-icon instagram"></span>Instagram</a>
                            <a href="#" onclick="event.preventDefault(); showSocialPopup('github', 'Github', 'https://github.com/nikhilsahni240')" class="sidebar-item-new"><span class="row-icon github"></span>Github</a>
                            <a href="#" onclick="event.preventDefault(); showSocialPopup('linkedin', 'LinkedIn', 'https://linkedin.com/in/nikhilsahni240')" class="sidebar-item-new"><span class="row-icon linkedin"></span>LinkedIn</a>
                        </div>
                    </div>
                    <div class="sidebar-section-new">
                        <div class="sidebar-header-new" onclick="toggleSidebarSection(this)">Skills <span class="chevron"></span></div>
                        <div class="sidebar-content-new">
                            <div class="sidebar-item-new"><span class="row-icon skill-web-design"></span>Web Dev</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-social-graphics"></span>Email Template Designer</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-video-production"></span>CSS Animation</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-ux-ui-design"></span>UX/UI Design</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-attention-to-detail"></span>Attention to Detail</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-creative-thinking"></span>Creative Thinking</div>
                            <div class="sidebar-item-new"><span class="row-icon skill-problem-solving"></span>Problem Solving</div>
                        </div>
                    </div>
                    <div class="sidebar-section-new">
                        <div class="sidebar-header-new" onclick="toggleSidebarSection(this)">Software <span class="chevron"></span></div>
                        <div class="sidebar-content-new">
                            <div class="sidebar-item-new"><span class="row-icon sw-adobe-cc"></span>Adobe Ps</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-vs-code"></span>VS Code</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-core"></span>Sitecore</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-claude"></span>Claude</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-chatgpt"></span>ChatGPT</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-git-github-copilot"></span>GitHub</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-docker"></span>Docker</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-dw"></span>Dreamweaver</div>
                            <div class="sidebar-item-new"><span class="row-icon sw-bs"></span>Bootstrap</div>
                        </div>
                    </div>
                </div>
                <div class="about-content-area">
                    <div class="content-inner-container">
                        <div class="about-header-text">About Me</div>
                        <div class="about-section">
                            <img class="about-avatar" src="assets/images/p1.webp">
                            <div class="about-text">
                                <p>
                                    I’m Nikhil, a Frontend & UI Developer based in Patna, India. My journey into development began after completing my Bachelor of Engineering from Rajiv Gandhi Proudyogiki Vishwavidyalaya, Bhopal, where I discovered a deep interest in crafting clean, user-friendly interfaces. Over the past 6.5+ years, I’ve worked across healthcare, gaming, and e-commerce—building everything from responsive websites and reusable UI components to high-volume HTML email campaigns. I’m driven by precision and consistency, and I take pride in delivering pixel-perfect work that balances performance with meaningful user experience.
                                </p>
                            </div>
                        </div>
                        <div class="about-section">
                            <img class="about-avatar" src="assets/images/p2.webp">
                            <div class="about-text">
                                <p>
                                    Growing up in Patna,Bihar, my interest in development grew alongside my curiosity for how things worked behind the screen. I was fascinated by the way a few lines of code could shape an entire experience—turning static layouts into something interactive, functional, and meaningful. That fascination only deepened as I started building websites and email campaigns that reached thousands of users. Seeing how thoughtful UI could improve engagement, streamline workflows, and even boost conversions made me realize the real impact of frontend work. It’s not just about writing code—it’s about creating experiences that feel seamless, intentional, and user-first. That mindset has stayed with me, and it still drives how I approach every project.
                                </p>
                            </div>
                        </div>
                        <div class="about-section">
                            <img class="about-avatar" src="assets/images/p3.webp">
                            <div class="about-text">
                                <p>
                                    I've always been as interested in how things are built as how they look. That pulled me deeper into frontend development over time, where I found I could bring the same design thinking to interactive, user-facing experiences. It felt like a natural extension of the work I was already doing—translating visual concepts into responsive, performant interfaces that actually function seamlessly across devices and platforms. Most of what I build now lives in that space, whether it's crafting reusable UI components in Sitecore, optimizing email campaigns for flawless rendering, or experimenting with React to push what's possible in the browser. For me, the web isn't just somewhere to park content—it's a dynamic medium where thoughtful development can shape real user experiences.
                                </p>
                            </div>
                        </div>
                        <div class="about-section">
                            <img class="about-avatar" src="assets/images/p4.webp">
                            <div class="about-text">
                                <p> 
                                    Cricket, chess, and music have taught me more than just patience and focus—they've shaped how I approach my work. Cricket taught me the value of consistency and playing the long game, where small, deliberate actions add up to big results over time. Chess sharpened my ability to think several steps ahead, anticipating edge cases and planning for scalability before writing a single line of code. And music gave me an ear for rhythm and flow, which surprisingly carries into crafting seamless UI interactions. Beyond that, I stay active with regular physical activity—it keeps my mind sharp and reminds me that discipline off-screen translates directly to discipline on-screen. I'm detail-oriented to a fault, and I'd rather ship fewer things done properly than rush through a lot of things done poorly. Every project I take on gets that same level of attention, whether it's a high-stakes email campaign for a healthcare client or a personal React project I'm building to sharpen my skills.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="explorer-statusbar-new">
                <span>Learn more about NikhilSahni</span>
            </div>
        </div>
    `,
    'contact': `
        <div class="contact-container">
            <div class="explorer-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item" data-action="new">New Message</div>
                        <div class="dropdown-item" onclick="closeWindow(this)">Exit</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Edit</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Cut</div>
                        <div class="dropdown-item disabled">Copy</div>
                        <div class="dropdown-item disabled">Paste</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">View</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Tools</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Help</span>
                </div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <div class="contact-toolbar">
                <button class="contact-btn disabled" id="contact-send-btn" data-action="send">
                    <div class="contact-btn-icon send"></div>
                    <span class="contact-btn-text">Send Message</span>
                </button>
                <button class="contact-btn" data-action="new">
                    <div class="contact-btn-icon new"></div>
                    <span class="contact-btn-text">New Message</span>
                </button>
                <div class="nav-btn-sep" style="height: 30px;"></div>
                <button class="contact-btn disabled">
                    <div class="contact-btn-icon cut"></div>
                </button>
                <button class="contact-btn disabled">
                    <div class="contact-btn-icon copy"></div>
                </button>
                <button class="contact-btn disabled">
                    <div class="contact-btn-icon paste"></div>
                </button>
                <div class="nav-btn-sep" style="height: 30px;"></div>
                <button class="contact-btn" data-action="linkedin">
                    <div class="contact-btn-icon linkedin"></div>
                    <span class="contact-btn-text">LinkedIn</span>
                </button>
            </div>
            <div class="contact-form">
                <div class="contact-row">
                    <div class="contact-label">To:</div>
                    <div class="contact-input-wrapper readonly">
                        <input type="text" value="Nikhil Sahni &lt;nikhilsahni240@gmail.com&gt;" readonly>
                    </div>
                </div>
                <div class="contact-row">
                    <div class="contact-label">From:</div>
                    <div class="contact-input-wrapper">
                        <input type="email" id="contact-from" placeholder="Your email address">
                    </div>
                </div>
                <div class="contact-row">
                    <div class="contact-label">Subject:</div>
                    <div class="contact-input-wrapper">
                        <input type="text" id="contact-subject" placeholder="regarding website">
                    </div>
                </div>
            </div>
            <div class="contact-body-area">
                <textarea class="contact-message-textarea" id="contact-message" placeholder="Write your Message"></textarea>
            </div>
            <div class="contact-statusbar">
                <span>Compose a message to Nikhil</span>
            </div>
        </div>
    `,
    'pinball': `
        <div class="pinball-game-container" style="background: #000; display: flex; justify-content: center; align-items: center; height: 100%; position: relative; overflow: hidden;">
            <canvas id="pinball-canvas" width="400" height="600" style="border: 2px solid #555; box-shadow: 0 0 20px rgba(0,255,255,0.2)"></canvas>
            
            <div class="pinball-instructions desktop-only" style="position: absolute; right: 20px; color: #fff; font-family: 'Tahoma', sans-serif; font-size: 0.8rem; background: rgba(255,255,255,0.1); padding: 10px; border-radius: 5px; z-index: 10;">
                <h4 style="margin-bottom: 5px;">Controls</h4>
                <p>A - Left Flipper</p>
                <p>D - Right Flipper</p>
                <p>Enter - Launch</p>
                <p>R - Restart Game</p>
            </div>

            <div class="pinball-mobile-controls" style="display: none; position: absolute; bottom: 5%; left: 0; width: 100%; padding: 0 10%; justify-content: space-between; align-items: flex-end; z-index: 20;">
                <div class="pinball-btn" data-key="a" style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border: 2px solid rgba(255,255,255,0.5); border-radius: 50%; color: white; display: flex; justify-content: center; align-items: center; font-size: 20px; font-weight: bold; user-select: none; touch-action: none;">L</div>
                <div style="display: flex; gap: 20px;">
                    <div class="pinball-btn" data-key="r" style="width: 50px; height: 50px; background: rgba(255,100,100,0.3); border: 2px solid rgba(255,100,100,0.6); border-radius: 50%; color: white; display: flex; justify-content: center; align-items: center; font-size: 14px; font-weight: bold; user-select: none; touch-action: none;">RST</div>
                    <div class="pinball-btn" data-key="enter" style="width: 50px; height: 50px; background: rgba(100,255,100,0.3); border: 2px solid rgba(100,255,100,0.6); border-radius: 50%; color: white; display: flex; justify-content: center; align-items: center; font-size: 12px; font-weight: bold; user-select: none; touch-action: none;">GO</div>
                </div>
                <div class="pinball-btn" data-key="d" style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border: 2px solid rgba(255,255,255,0.5); border-radius: 50%; color: white; display: flex; justify-content: center; align-items: center; font-size: 20px; font-weight: bold; user-select: none; touch-action: none;">R</div>
            </div>
        </div>
    `,
    'cmd': `
        <div class="cmd-window">
            <div class="terminal-output">Nikhil Sahni XP v1.0 (Mar 2026)\nInspired by Windows XP and MitchIvin XP \n\nType 'help' for a list of commands.\nPress ENTER/RETURN to execute commands.</div>
            <div class="terminal-input-line">
                <span class="terminal-prompt">C:\\></span>
                <input type="text" class="terminal-input" autofocus spellcheck="false">
            </div>
        </div>
    `,
    'mediaPlayer': `
        <div class="media-player-container">
            <!-- Menu bar -->
            <div class="explorer-menubar mp-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item" onclick="closeWindow(this)">Exit</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">View</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Zoom</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Play</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Tools</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Help</span>
                </div>
                <span class="mp-view-toggle" title="Toggle Playlist" style="margin-left: auto; padding: 0 8px; cursor: pointer; font-size: 11px; align-self: center;">☰ Playlist</span>
            </div>
            <!-- Body: playlist + video -->
            <div class="mp-body">
                <!-- Playlist -->
                <div class="mp-playlist">
                    <div class="mp-playlist-header">
                        <span>Now Playing</span>
                        <div class="mp-header-right">
                            <span id="mp-count"></span>
                            <span class="mp-close-playlist" title="Hide Playlist">◀</span>
                        </div>
                    </div>
                    <div class="mp-playlist-items"></div>
                </div>
                <!-- Video area -->
                <div class="mp-video-area">
                    <video class="mp-video" preload="metadata"></video>
                    <div class="mp-video-overlay">
                        <div class="mp-big-play">▶</div>
                    </div>
                </div>
            </div>
            <!-- Control bar -->
            <div class="mp-controls">
                <!-- Seek row -->
                <div class="mp-seek-row">
                    <span class="mp-time">0:00 / 0:00</span>
                    <input type="range" class="mp-seek" min="0" max="100" value="0" step="0.1">
                </div>
                <!-- Button row -->
                <div class="mp-btn-row">
                    <button class="mp-transport-btn mp-prev" title="Previous">⏮</button>
                    <button class="mp-transport-btn mp-play-pause" title="Play / Pause">▶</button>
                    <button class="mp-transport-btn mp-next" title="Next">⏭</button>
                    <div class="mp-btn-spacer"></div>
                    <div class="mp-volume-area">
                        <span class="mp-vol-icon" title="Mute/Unmute">🔊</span>
                        <input type="range" class="mp-volume" min="0" max="100" value="70" step="1">
                    </div>
                    <button class="mp-loop-btn" title="Loop: Off">🔁</button>
                </div>
            </div>
            <!-- Status bar -->
            <div class="mp-statusbar">
                <div class="mp-statusbar-dot"></div>
                <span class="mp-status-text">Ready</span>
            </div>
        </div>
    `,
    'paint': `
        <div class="paint-container">
            <div class="explorer-menubar paint-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Edit</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">View</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Image</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Colors</span>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Help</span>
                </div>
            </div>
            <div class="paint-content-wrapper">
                <div class="paint-sidebar">
                    <div class="paint-tool" data-tool="free-select" title="Free-Form Select"></div>
                    <div class="paint-tool" data-tool="select" title="Select"></div>
                    <div class="paint-tool" data-tool="eraser" title="Eraser"></div>
                    <div class="paint-tool" data-tool="fill" title="Fill With Color"></div>
                    <div class="paint-tool" data-tool="pick-color" title="Pick Color"></div>
                    <div class="paint-tool" data-tool="magnifier" title="Magnifier"></div>
                    <div class="paint-tool" data-tool="pencil" title="Pencil"></div>
                    <div class="paint-tool" data-tool="brush" title="Brush"></div>
                    <div class="paint-tool" data-tool="airbrush" title="Airbrush"></div>
                    <div class="paint-tool" data-tool="text" title="Text"></div>
                    <div class="paint-tool" data-tool="line" title="Line"></div>
                    <div class="paint-tool" data-tool="curve" title="Curve"></div>
                    <div class="paint-tool" data-tool="rectangle" title="Rectangle"></div>
                    <div class="paint-tool" data-tool="polygon" title="Polygon"></div>
                    <div class="paint-tool" data-tool="ellipse" title="Ellipse"></div>
                    <div class="paint-tool" data-tool="rounded-rect" title="Rounded Rectangle"></div>
                </div>
                <div class="paint-canvas-area">
                    <div class="paint-canvas-scrollbox">
                        <canvas class="paint-canvas"></canvas>
                        <div class="canvas-resizer bottom-right"></div>
                    </div>
                </div>
            </div>
            <div class="paint-bottom-box">
                <div class="paint-color-preview">
                    <div class="color-preview-bg"></div>
                    <div class="color-preview-fg"></div>
                </div>
                <div class="paint-colors-grid">
                    <div class="paint-color" style="background: #000000;" data-color="#000000"></div>
                    <div class="paint-color" style="background: #808080;" data-color="#808080"></div>
                    <div class="paint-color" style="background: #800000;" data-color="#800000"></div>
                    <div class="paint-color" style="background: #808000;" data-color="#808000"></div>
                    <div class="paint-color" style="background: #008000;" data-color="#008000"></div>
                    <div class="paint-color" style="background: #008080;" data-color="#008080"></div>
                    <div class="paint-color" style="background: #000080;" data-color="#000080"></div>
                    <div class="paint-color" style="background: #800080;" data-color="#800080"></div>
                    <div class="paint-color" style="background: #808040;" data-color="#808040"></div>
                    <div class="paint-color" style="background: #004040;" data-color="#004040"></div>
                    <div class="paint-color" style="background: #0080ff;" data-color="#0080ff"></div>
                    <div class="paint-color" style="background: #004080;" data-color="#004080"></div>
                    <div class="paint-color" style="background: #4000ff;" data-color="#4000ff"></div>
                    <div class="paint-color" style="background: #804000;" data-color="#804000"></div>
                    
                    <div class="paint-color" style="background: #ffffff;" data-color="#ffffff"></div>
                    <div class="paint-color" style="background: #c0c0c0;" data-color="#c0c0c0"></div>
                    <div class="paint-color" style="background: #ff0000;" data-color="#ff0000"></div>
                    <div class="paint-color" style="background: #ffff00;" data-color="#ffff00"></div>
                    <div class="paint-color" style="background: #00ff00;" data-color="#00ff00"></div>
                    <div class="paint-color" style="background: #00ffff;" data-color="#00ffff"></div>
                    <div class="paint-color" style="background: #0000ff;" data-color="#0000ff"></div>
                    <div class="paint-color" style="background: #ff00ff;" data-color="#ff00ff"></div>
                    <div class="paint-color" style="background: #ffff80;" data-color="#ffff80"></div>
                    <div class="paint-color" style="background: #00ff80;" data-color="#00ff80"></div>
                    <div class="paint-color" style="background: #80ffff;" data-color="#80ffff"></div>
                    <div class="paint-color" style="background: #8080ff;" data-color="#8080ff"></div>
                    <div class="paint-color" style="background: #ff0080;" data-color="#ff0080"></div>
                    <div class="paint-color" style="background: #ff8040;" data-color="#ff8040"></div>
                </div>
            </div>
            <div class="paint-statusbar">
                <span>For Help, click Help Topics on the Help Menu.</span>
            </div>
        </div>
    `,
    'images': `
        <div class="image-viewer-container">
            <div class="explorer-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">File</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Open</div>
                        <div class="dropdown-item disabled">Send</div>
                        <div class="dropdown-item disabled">Print</div>
                        <div class="dropdown-item" data-action="exit">Exit</div>
                    </div>
                </div>
                <div class="menu-item disabled"><span>Edit</span></div>
                <div class="menu-item disabled"><span>View</span></div>
                <div class="menu-item disabled"><span>Help</span></div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <div class="explorer-address-bar">
                <span class="address-label">Address</span>
                <div class="address-box">
                    <div class="address-progress"></div>
                    <div class="address-icon photos"></div>
                    <input type="text" value="C:\\Users\\Nikhil\\Assets" readonly>
                    <img src="assets/icon/tooldropdown.webp" class="address-dropdown-icon">
                </div>
                <div class="go-button-container">
                    <img src="assets/icon/go.webp">
                    <span>Go</span>
                </div>
            </div>
            <div class="iv-main-view">
                <div class="iv-image-wrapper">
                    <img id="iv-current-img" src="">
                </div>
            </div>
            <div class="iv-bottom-toolbar">
                <div class="iv-controls">
                    <button class="iv-action-btn" id="iv-back-btn" title="Previous Image">
                        <img src="assets/icon/back.webp">
                        <span>Back</span>
                    </button>
                    <button class="iv-action-btn" id="iv-next-btn" title="Next Image">
                        <img src="assets/icon/forward.webp">
                        <span>Next</span>
                    </button>
                    <div class="iv-sep"></div>
                    <button class="iv-action-btn disabled" title="Print"><img src="assets/icon/print.webp"></button>
                    <button class="iv-action-btn" id="iv-zoom-btn" title="Zoom"><img src="assets/icon/search.webp"><span>Zoom</span></button>
                    <button class="iv-action-btn" id="iv-save-btn" title="Set as Wallpaper"><img src="assets/icon/save.webp"><span>Wallpaper</span></button>
                </div>
            </div>
            <div class="iv-statusbar">
                <span id="iv-status-text">Ready</span>
            </div>
        </div>
    `,
    'doom': `
        <div class="doom-container">
            <div class="doom-menubar explorer-menubar">
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Game</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item" id="doom-fullscreen-btn">Full Screen</div>
                        <div class="dropdown-item" onclick="closeWindow(this)">Exit</div>
                    </div>
                </div>
                <div class="menu-item">
                    <span onclick="toggleExplorerMenu(this)">Help</span>
                    <div class="menu-dropdown">
                        <div class="dropdown-item disabled">Arrow Keys / WASD — Move</div>
                        <div class="dropdown-item disabled">Ctrl — Fire</div>
                        <div class="dropdown-item disabled">Alt — Open Door</div>
                        <div class="dropdown-item disabled">Space — Use / Shoot</div>
                        <div class="dropdown-item disabled">1-7 — Switch Weapon</div>
                    </div>
                </div>
                <img src="assets/icon/barlogo.webp" class="sidebar-logo">
            </div>
            <div class="doom-frame-area">
                <iframe
                    id="doom-iframe"
                    class="doom-iframe"
                    src="doom.html"
                    frameborder="0"
                    allowfullscreen
                    allow="autoplay; fullscreen; pointer-lock"
                ></iframe>
            </div>
            <div class="doom-statusbar">
                <span class="doom-status-icon">🎮</span>
                <span>DOOM (1993) — id Software &nbsp;|&nbsp; WASD / Arrow Keys &nbsp;|&nbsp; Ctrl / Left Click = Fire &nbsp;|&nbsp; Space = Open/Use</span>
            </div>
        </div>
    `
};

function setWindowProgress(appId, percentage) {
    const win = document.getElementById(`window-${appId}`);
    if (win) {
        const progress = win.querySelector('.address-progress');
        if (progress) {
            progress.style.width = `${percentage}%`;
            progress.style.display = 'block';
            progress.style.opacity = '1';
            if (percentage >= 100) {
                setTimeout(() => {
                    progress.style.opacity = '0';
                    setTimeout(() => {
                        progress.style.display = 'none';
                        progress.style.width = '0%';
                        progress.style.opacity = '1';
                    }, 300);
                }, 500);
            }
        }
    }
}

function simulateWindowProgress(appId) {
    setWindowProgress(appId, 10);
    setTimeout(() => setWindowProgress(appId, 40), 200);
    setTimeout(() => setWindowProgress(appId, 80), 500);
    setTimeout(() => setWindowProgress(appId, 100), 800);
}

function openWindow(appId) {
    if (openWindows[appId]) {
        // Already open, restore or focus
        const win = openWindows[appId].win;
        win.style.display = 'flex';
        focusWindow(win);
        updateTaskbar();
        return;
    }

    const template = document.getElementById('window-template');
    const clone = template.content.cloneNode(true);
    const win = clone.querySelector('.window');

    win.id = `window-${appId}`;
    win.dataset.appId = appId;
    win.style.zIndex = ++highestZIndex;

    // Initial size and position - staggered
    const offset = Object.keys(openWindows).length * 40; /* Increased to 40px for better visibility */
    if (appId === 'pinball') {
        win.style.width = '700px';
        win.style.height = '680px';
    } else if (appId === 'musicplayer') {
        win.style.width = '354px';
        win.style.height = '222px';
        // Disable (but keep visible) maximize button for music player
        const maxBtn = win.querySelector('.max-btn');
        if (maxBtn) {
            maxBtn.disabled = true;
            maxBtn.style.pointerEvents = 'none';
            maxBtn.style.opacity = '0.4';
        }
    } else if (appId === 'projects') {
        win.style.width = '860px';
        win.style.height = '540px';
    } else if (appId === 'doom') {
        win.style.width = '820px';
        win.style.height = '600px';
    } else {
        win.style.width = '750px';
        win.style.height = '500px';
    }
    win.style.left = `${60 + offset}px`;
    win.style.top = `${60 + offset}px`;

    // Customize text/content
    const titleText = win.querySelector('.window-title');
    const body = win.querySelector('.window-body');
    const windowIcon = win.querySelector('.window-icon');

    titleText.innerText = appTitles[appId.toLowerCase()] || appId.toUpperCase();
    body.innerHTML = contentMap[appId] || `<p>Content for ${appId}</p>`;

    if (windowIcon && appIcons[appId]) {
        windowIcon.style.backgroundImage = `url('${appIcons[appId]}')`;
    }

    windowLayer.appendChild(win);

    openWindows[appId] = { win, maximized: false };

    // Add resizer events - prevent resizing for musicplayer
    if (appId !== 'musicplayer') {
        win.querySelectorAll('.resizer').forEach(hr => {
            hr.addEventListener('mousedown', (e) => startResize(e, hr.classList[1]));
            hr.addEventListener('touchstart', (e) => startResize(e, hr.classList[1]), { passive: false });
        });
    } else {
        win.querySelectorAll('.resizer').forEach(hr => hr.remove());
    }

    if (appId !== 'images' && appId !== 'resume') {
        simulateWindowProgress(appId);
    }

    // Initialize dynamic content
    if (appId === 'pinball') {
        new PinballGame('pinball-canvas');
        
        // Attach touch controls for mobile
        const triggerKey = (eventName, key) => {
            window.dispatchEvent(new KeyboardEvent(eventName, { key: key }));
        };
        win.querySelectorAll('.pinball-btn').forEach(btn => {
            const key = btn.getAttribute('data-key');
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                btn.style.opacity = '1';
                triggerKey('keydown', key);
            });
            const release = (e) => {
                e.preventDefault();
                btn.style.opacity = '';
                triggerKey('keyup', key);
            };
            btn.addEventListener('pointerup', release);
            btn.addEventListener('pointerout', release);
            btn.addEventListener('pointercancel', release);
        });
    } else if (appId === 'cmd') {
        initCmd(win);
    } else if (appId === 'mediaPlayer') {
        initMediaPlayer(win);
    } else if (appId === 'paint') {
        initPaint(win);
    } else if (appId === 'images') {
        initImageViewer(win); // Will handle progress internally
    } else if (appId === 'resume') {
        initResume(win); // Will handle progress internally
    } else if (appId === 'contact') {
        initContact(win);
    } else if (appId === 'musicplayer') {
        initMusicPlayer(win);
    } else if (appId === 'projects') {
        initProjectsExplorer(win);
    } else if (appId === 'doom') {
        initDoom(win);
    }

    updateTaskbar();
    focusWindow(win);
}

function initCmd(win) {
    const input = win.querySelector('.terminal-input');
    const output = win.querySelector('.terminal-output');

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value.trim().toLowerCase();
            const response = processCmd(cmd);

            output.innerText += `\nC:\\> ${input.value}\n${response}\n`;
            input.value = '';
            win.querySelector('.cmd-window').scrollTop = win.querySelector('.cmd-window').scrollHeight;
        }
    });

    // Auto-focus on click
    win.addEventListener('click', () => input.focus());

    // Mobile: Scroll to bottom when keyboard appears
    input.addEventListener('focus', () => {
        if (isMobile) {
            setTimeout(() => {
                const cmdWindow = win.querySelector('.cmd-window');
                if (cmdWindow) cmdWindow.scrollTop = cmdWindow.scrollHeight;
            }, 300);
        }
    });
}

function processCmd(cmd) {
    switch (cmd) {
        case 'help':
            return 'Info: AUTHOR, STACK, DISCLAIMER\nCommands: DATE, TIME, VER, HELP, EXIT';
        case 'author':
            return 'Designed and developed by Nikhil Sahni, created with HTML, Css, Javascript and Problem Solving Skills';
        case 'stack':
            return 'HTML\nCSS\nJavaScript\n\nKey Dependencies:\ncss files\nHtml files\njs files\nIcons\nImages\n';
        case 'disclaimer':
            return 'This personal portfolio site is a non-commercial project, inspired by the Windows XP interface as a creative homage to showcase my front-end development skills. All Windows XP-related logos, brands, and design elements remain the property of their respective owners (Microsoft Corporation) and are used here for parody/inspiration, with no claim of ownership. This site is independent and has no affiliation with or endorsement from any original creator or brand. All code and professional content, including my resume and projects, are my own.';
        case 'date':
            return new Date().toLocaleDateString();
        case 'time':
            return new Date().toLocaleTimeString();
        case 'ver':
            return 'Nikhil Sahni XP v3.0 (April 2026)';
        case 'exit':
            setTimeout(() => {
                const win = document.querySelector('#window-cmd');
                if (win) closeWindow(win.querySelector('.close-btn'));
            }, 100);
            return 'Closing Command Prompt...';
        case '':
            return '';
        default:
            return `'${cmd}' is not recognized as an internal or external command, operable program or batch file.`;
    }
}

function initMediaPlayer(win) {
    if (typeof window.initMediaPlayerWidget === 'function') {
        window.initMediaPlayerWidget(win);
    }
}

function initPaint(win) {
    const canvas = win.querySelector('.paint-canvas');
    const ctx = canvas.getContext('2d');
    const tools = win.querySelectorAll('.paint-tool');
    const colors = win.querySelectorAll('.paint-color');
    const previewFg = win.querySelector('.color-preview-fg');

    // Set internal canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Fill white initially
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let drawing = false;
    let currentTool = 'brush';
    let currentColor = '#000000';

    ctx.lineCap = 'round';
    ctx.lineWidth = 3;

    canvas.style.touchAction = 'none'; // Prevent scrolling while drawing

    canvas.addEventListener('pointerdown', (e) => {
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        ctx.beginPath();
        draw(e);
    });

    canvas.addEventListener('pointermove', draw);
    canvas.addEventListener('pointerup', (e) => {
        drawing = false;
        canvas.releasePointerCapture(e.pointerId);
        ctx.beginPath();
    });
    canvas.addEventListener('pointerleave', () => {
        drawing = false;
    });

    function draw(e) {
        if (!drawing) return;
        const rect = canvas.getBoundingClientRect();

        // Scale coordinates if canvas style differs from internal size
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        ctx.strokeStyle = (currentTool === 'eraser') ? '#ffffff' : currentColor;
        ctx.lineWidth = (currentTool === 'eraser') ? 20 : (currentTool === 'pencil' ? 1 : 4);

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    }

    tools.forEach(t => t.addEventListener('click', () => {
        tools.forEach(tool => tool.classList.remove('selected'));
        t.classList.add('selected');
        currentTool = t.dataset.tool;
    }));

    colors.forEach(c => c.addEventListener('click', () => {
        currentColor = c.dataset.color;
        if (previewFg) previewFg.style.background = currentColor;
    }));

    // Select brush by default
    const defaultTool = Array.from(tools).find(t => t.dataset.tool === 'brush');
    if (defaultTool) defaultTool.click();
}

function initImageViewer(win) {
    const display = win.querySelector('.iv-display');
    const nextBtn = win.querySelector('#iv-next');
    const prevBtn = win.querySelector('#iv-prev');

    const screenshots = [
        'assets/icon/projects.webp',
        'assets/icon/resume.webp',
        'assets/icon/about.webp',
        'assets/icon/contact.webp'
    ];
    let currentIndex = 0;

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % screenshots.length;
        display.src = screenshots[currentIndex];
    });

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + screenshots.length) % screenshots.length;
        display.src = screenshots[currentIndex];
    });
}

function closeWindow(btn) {
    const win = btn.closest('.window');
    const appId = win.dataset.appId;

    // Stop music if music player is being closed
    if (appId === 'musicplayer') {
        const allAudioTags = win.querySelectorAll('audio');
        allAudioTags.forEach(a => { a.pause(); a.src = ''; });
        // Also stop the global music player audio if it exists
        if (window._musicPlayerAudio) {
            window._musicPlayerAudio.pause();
            window._musicPlayerAudio.src = '';
            window._musicPlayerAudio = null;
        }
    }

    win.remove();
    delete openWindows[appId];
    updateTaskbar();
}

function minimizeWindow(btn) {
    const win = btn.closest('.window');
    win.style.display = 'none';
    updateTaskbar();
}

function maximizeWindow(btn) {
    const win = btn.closest('.window');
    const appId = win.dataset.appId;
    const winData = openWindows[appId];

    if (winData.maximized) {
        win.classList.remove('maximized');
        win.style.width = winData.oldWidth;
        win.style.height = winData.oldHeight;
        win.style.left = winData.oldLeft;
        win.style.top = winData.oldTop;
        winData.maximized = false;
        btn.setAttribute('aria-label', 'Maximize');
    } else {
        winData.oldWidth = win.style.width;
        winData.oldHeight = win.style.height;
        winData.oldLeft = win.style.left;
        winData.oldTop = win.style.top;

        win.classList.add('maximized');
        win.style.width = '100%';
        win.style.height = '100%';
        win.style.left = '0';
        win.style.top = '0';
        winData.maximized = true;
        btn.setAttribute('aria-label', 'Restore');
    }
}

function focusWindow(win) {
    win.style.display = 'flex';
    win.style.zIndex = ++highestZIndex;

    // Update active tasks
    document.querySelectorAll('.taskbar-app').forEach(el => el.classList.remove('active'));
    const taskApp = document.getElementById(`task-${win.dataset.appId}`);
    if (taskApp) taskApp.classList.add('active');
}

// Taskbar Management
function updateTaskbar() {
    taskbarApps.innerHTML = '';
    const template = document.getElementById('taskbar-app-template');

    for (const [appId, data] of Object.entries(openWindows)) {
        const clone = template.content.cloneNode(true);
        const taskApp = clone.querySelector('.taskbar-app');
        taskApp.id = `task-${appId}`;
        taskApp.querySelector('.app-title').innerText = appTitles[appId] || appId;

        const iconEl = taskApp.querySelector('.app-icon');
        if (appIcons[appId]) {
            iconEl.style.backgroundImage = `url('${appIcons[appId]}')`;
        }

        taskApp.dataset.appId = appId;
        if (data.win.style.display !== 'none') {
            taskApp.classList.add('active');
        }
        taskbarApps.appendChild(taskApp);
    }
}

function restoreWindow(taskEl) {
    const appId = taskEl.dataset.appId;
    const win = openWindows[appId].win;

    if (win.style.display === 'none') {
        focusWindow(win);
    } else if (win.style.zIndex == highestZIndex) {
        // Toggle minimize if already active
        minimizeWindow(win.querySelector('.min-btn'));
    } else {
        focusWindow(win);
    }
}

// Resize and Drag functionality
let isResizing = false;
let isDragging = false;
let currentWindow = null;
let resizeType = '';
let startX, startY;
let initialWidth, initialHeight, initialLeft, initialTop;

function startResize(e, type) {
    e.preventDefault();
    e.stopPropagation();

    const win = e.target.closest('.window');
    const winData = openWindows[win.dataset.appId];
    if (winData.maximized || isMobile) return;

    isResizing = true;
    resizeType = type;
    currentWindow = win;

    if (e.type === "touchstart") {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    } else {
        startX = e.clientX;
        startY = e.clientY;
    }

    initialWidth = parseInt(window.getComputedStyle(win).width, 10);
    initialHeight = parseInt(window.getComputedStyle(win).height, 10);
    initialLeft = parseInt(window.getComputedStyle(win).left, 10);
    initialTop = parseInt(window.getComputedStyle(win).top, 10);

    focusWindow(win);
}

function handlePointerMove(e) {
    if ((!isDragging && !isResizing) || !currentWindow) return;

    let clientX, clientY;
    if (e.type === "touchmove") {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
        if (isResizing) e.preventDefault();
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }

    const dx = clientX - startX;
    const dy = clientY - startY;

    if (isResizing) {
        let newWidth = initialWidth;
        let newHeight = initialHeight;
        let newLeft = initialLeft;
        let newTop = initialTop;

        const minW = 200;
        const minH = 100;

        // X-axis resizing (Width and Left)
        if (resizeType.includes('e')) {
            newWidth = Math.max(minW, initialWidth + dx);
        } else if (resizeType.includes('w')) {
            newLeft = initialLeft + dx;
            newWidth = initialWidth + (initialLeft - newLeft);
            if (newWidth < minW) {
                newWidth = minW;
                newLeft = initialLeft + initialWidth - minW;
            }
        }

        // Y-axis resizing (Height and Top)
        if (resizeType.includes('s')) {
            newHeight = Math.max(minH, initialHeight + dy);
        } else if (resizeType.includes('n')) {
            newTop = Math.max(0, initialTop + dy);
            newHeight = initialHeight + (initialTop - newTop);
            if (newHeight < minH) {
                newHeight = minH;
                newTop = initialTop + initialHeight - minH;
            }
        }

        currentWindow.style.width = `${newWidth}px`;
        currentWindow.style.height = `${newHeight}px`;
        currentWindow.style.left = `${newLeft}px`;
        currentWindow.style.top = `${newTop}px`;

        // Update canvases if they exist
        if (currentWindow.dataset.appId === 'paint') {
            const canvas = currentWindow.querySelector('canvas');
            if (canvas) {
                // For Paint, we might want to scale the canvas or just keep it
                // For now, let's just ensure it fills the available area if we wanted,
                // but XP Paint actually kept the canvas fixed size and scrolled.
            }
        }
    } else if (isDragging) {
        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        // Boundaries - Only restrict Top as requested
        newTop = Math.max(0, newTop);

        currentWindow.style.left = `${newLeft}px`;
        currentWindow.style.top = `${newTop}px`;
    }
}

document.addEventListener('mousemove', handlePointerMove);
document.addEventListener('touchmove', handlePointerMove, { passive: false });

function handlePointerEnd() {
    isDragging = false;
    isResizing = false;
    currentWindow = null;
}

function dragWindow(e, titleBar) {
    if (isResizing || isMobile) return;

    const win = titleBar.closest('.window');
    const winData = openWindows[win.dataset.appId];
    if (winData.maximized) return;

    isDragging = true;
    currentWindow = win;

    if (e.type === "touchstart") {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    } else {
        startX = e.clientX;
        startY = e.clientY;
    }

    initialLeft = parseInt(window.getComputedStyle(currentWindow).left, 10);
    initialTop = parseInt(window.getComputedStyle(currentWindow).top, 10);

    focusWindow(currentWindow);
}

document.addEventListener('mouseup', handlePointerEnd);
document.addEventListener('touchend', handlePointerEnd);

// Start Menu
function toggleStartMenu() {
    startMenu.classList.toggle('hidden');
    document.querySelector('.start-btn').classList.toggle('open');
}

document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('#start-menu') && !e.target.closest('.start-btn')) {
        startMenu.classList.add('hidden');
        document.querySelector('.start-btn').classList.remove('open');
    }
});
document.addEventListener('touchstart', (e) => {
    if (!e.target.closest('#start-menu') && !e.target.closest('.start-btn')) {
        startMenu.classList.add('hidden');
        document.querySelector('.start-btn').classList.remove('open');
    }
});

function startClock() {
    setInterval(() => {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        document.getElementById('clock').innerText = hours + ':' + minutes + ' ' + ampm;
    }, 1000);
}

// CRT Effect Toggle
function toggleCrt() {
    document.body.classList.toggle('crt-active');
}

// Sidebar Accordion
function toggleSidebarSection(header) {
    const section = header.parentElement;
    section.classList.toggle('collapsed');
}

// Explorer Menu Dropdowns
function toggleExplorerMenu(element) {
    const menuItem = element.closest('.menu-item');
    const isAlreadyOpen = menuItem.classList.contains('menu-open');

    // Close all menus everywhere first
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('menu-open');
    });

    if (!isAlreadyOpen) {
        menuItem.classList.add('menu-open');
        const win = menuItem.closest('.window');
        if (win) win.dataset.menuActive = "true";
    } else {
        const win = menuItem.closest('.window');
        if (win) delete win.dataset.menuActive;
    }
}

// Hover-to-switch behavior
document.addEventListener('mouseover', (e) => {
    const menuItem = e.target.closest('.menu-item');
    if (!menuItem) return;

    const win = menuItem.closest('.window');
    if (win && win.dataset.menuActive === "true") {
        // If a menu is already open in this window, switch to this one on hover
        const isAlreadyOpen = menuItem.classList.contains('menu-open');
        if (!isAlreadyOpen) {
            document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('menu-open'));
            menuItem.classList.add('menu-open');
        }
    }
});

// Global click handler for closing dropdowns
document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.menu-item')) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('menu-open');
        });
        // Clear active menu flags
        document.querySelectorAll('.window').forEach(win => {
            delete win.dataset.menuActive;
        });
    }
});

// Balloon Tip Management
let balloonTimeout;
let isBalloonClosing = false;

// Store original balloon content for recovery
let originalBalloonContent = null;

function showBalloon(title = null, message = null, playSound = false) {
    if (isBalloonClosing) return;

    const root = document.getElementById('balloon-root');
    const balloon = root ? root.querySelector('.balloon') : null;

    if (root && balloon) {
        // Init original content if first time
        if (!originalBalloonContent) {
            originalBalloonContent = {
                header: root.querySelector('.balloon__header__text').innerHTML,
                first: root.querySelector('.balloon__text__first').innerHTML,
                second: root.querySelector('.balloon__text__second').innerHTML,
                secondVisible: root.querySelector('.balloon__text__second').style.display !== 'none'
            };
        }

        const titleEl = root.querySelector('.balloon__header__text');
        const firstText = root.querySelector('.balloon__text__first');
        const secondText = root.querySelector('.balloon__text__second');

        if (title || message) {
            if (title) titleEl.innerText = title;
            if (message) firstText.innerText = message;
            if (secondText) secondText.style.display = 'none';
        } else {
            // Restore defaults
            titleEl.innerHTML = originalBalloonContent.header;
            firstText.innerHTML = originalBalloonContent.first;
            if (secondText) {
                secondText.innerHTML = originalBalloonContent.second;
                secondText.style.display = originalBalloonContent.secondVisible ? 'block' : 'none';
            }
        }

        // Play notification sound if requested
        if (playSound) {
            const notificationSound = new Audio('assets/music/notification/notification.wav');
            notificationSound.play().catch(e => console.log("Sound play failed:", e));
        }

        if (balloonTimeout) clearTimeout(balloonTimeout);

        if (!root.classList.contains('balloon-hidden')) {
            balloon.classList.add('hide');
            setTimeout(() => {
                balloon.classList.remove('hide');
            }, 50);
        } else {
            balloon.classList.remove('hide');
            root.classList.remove('balloon-hidden');
        }

        balloonTimeout = setTimeout(hideBalloon, 15000);
    }
}

function hideBalloon() {
    const root = document.getElementById('balloon-root');
    const balloon = root ? root.querySelector('.balloon') : null;

    if (root && balloon) {
        if (balloonTimeout) clearTimeout(balloonTimeout);

        isBalloonClosing = true;
        balloon.classList.add('hide');

        setTimeout(() => {
            if (balloon.classList.contains('hide')) {
                root.classList.add('balloon-hidden');
            }
            isBalloonClosing = false;
        }, 1000);
    }
}

function initResume(win) {
    const frame = win.querySelector('#resume-frame');
    const wrapper = win.querySelector('.resume-frame-wrapper');
    const scrollEl = win.querySelector('#resume-pdf-scroll');   // ← the real scroll container
    const notFound = win.querySelector('.resume-not-found');
    const sbUp = win.querySelector('#resume-sb-up');
    const sbDown = win.querySelector('#resume-sb-down');
    const sbTrack = win.querySelector('#resume-sb-track');
    const sbThumb = win.querySelector('#resume-sb-thumb');

    const pdfUrl = 'assets/PDF/Nikhil.pdf';
    const iframeUrl = pdfUrl + '#toolbar=0&navpanes=0&scrollbar=0&view=FitW';
    const STEP = 80;

    // ── Dynamically size iframe to fit exactly 2 A4 pages ──
    function setIframeHeight() {
        if (!frame || !scrollEl) return;
        const w = scrollEl.clientWidth || 700;
        // A4 ratio: 297/210 per page, 2 pages + ~28px gap Chrome adds between pages
        const h = Math.ceil(w * (297 / 210) * 2 + 56);
        frame.style.height = h + 'px';
        updateThumb();
    }

    // Recalculate on window resize
    window.addEventListener('resize', setIframeHeight);

    // ── Real scrollbar: reads/writes scrollEl.scrollTop (plain div, no cross-origin issues) ──

    function updateThumb() {
        if (!sbTrack || !sbThumb || !scrollEl) return;
        const scrollTop = scrollEl.scrollTop;
        const scrollHeight = scrollEl.scrollHeight;
        const clientHeight = scrollEl.clientHeight;
        const trackH = sbTrack.clientHeight;
        const scrollRange = Math.max(1, scrollHeight - clientHeight);
        const thumbH = Math.max(24, Math.round((clientHeight / scrollHeight) * trackH));
        const thumbTop = Math.round((scrollTop / scrollRange) * (trackH - thumbH));
        sbThumb.style.height = thumbH + 'px';
        sbThumb.style.top = Math.min(trackH - thumbH, Math.max(0, thumbTop)) + 'px';
    }

    function scrollTo(top) {
        if (!scrollEl) return;
        scrollEl.scrollTop = Math.max(0, Math.min(scrollEl.scrollHeight - scrollEl.clientHeight, top));
        updateThumb();
    }

    // Sync thumb whenever the div scrolls (wheel, keyboard, etc.)
    if (scrollEl) {
        scrollEl.addEventListener('scroll', updateThumb, { passive: true });
    }

    // Initialize: size iframe + sync thumb when PDF loads
    if (frame) {
        frame.addEventListener('load', () => {
            setTimeout(() => { setIframeHeight(); updateThumb(); }, 150);
        });
    }
    // Also run immediately (covers case where src is already cached)
    setTimeout(() => { setIframeHeight(); updateThumb(); }, 300);

    // Arrow buttons — click or hold
    if (sbUp) {
        sbUp.addEventListener('mousedown', (e) => {
            e.preventDefault();
            scrollTo(scrollEl.scrollTop - STEP);
            let iv = setInterval(() => scrollTo(scrollEl.scrollTop - STEP), 80);
            document.addEventListener('mouseup', () => clearInterval(iv), { once: true });
        });
    }
    if (sbDown) {
        sbDown.addEventListener('mousedown', (e) => {
            e.preventDefault();
            scrollTo(scrollEl.scrollTop + STEP);
            let iv = setInterval(() => scrollTo(scrollEl.scrollTop + STEP), 80);
            document.addEventListener('mouseup', () => clearInterval(iv), { once: true });
        });
    }

    // Track click = jump to position
    if (sbTrack) {
        sbTrack.addEventListener('mousedown', (e) => {
            if (e.target === sbThumb) return;
            e.preventDefault();
            const rect = sbTrack.getBoundingClientRect();
            const pos = e.clientY - rect.top;
            const thumbH = sbThumb ? sbThumb.clientHeight : 24;
            const scrollRange = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
            scrollTo(Math.round((pos / (sbTrack.clientHeight - thumbH)) * scrollRange));
        });
    }

    // Thumb drag
    let thumbDragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;

    if (sbThumb) {
        sbThumb.addEventListener('mousedown', (e) => {
            e.preventDefault();
            thumbDragging = true;
            dragStartY = e.clientY;
            dragStartScroll = scrollEl ? scrollEl.scrollTop : 0;
            document.body.style.userSelect = 'none';
        });
    }
    document.addEventListener('mousemove', (e) => {
        if (!thumbDragging || !sbTrack || !scrollEl) return;
        const dy = e.clientY - dragStartY;
        const thumbH = sbThumb ? sbThumb.clientHeight : 24;
        const scrollRange = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
        scrollTo(dragStartScroll + Math.round((dy / (sbTrack.clientHeight - thumbH)) * scrollRange));
    });
    document.addEventListener('mouseup', () => {
        if (thumbDragging) { thumbDragging = false; document.body.style.userSelect = ''; }
    });

    // Set iframe src
    if (frame) {
        const absolutePdfUrl = new URL(pdfUrl, window.location.href).href;
        const isLocal = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1' || 
                        window.location.hostname.endsWith('.local') ||
                        window.location.protocol === 'file:';

        if (isMobile && !isLocal) {
            // Android Chrome doesn't embed PDFs natively. Google Docs Viewer is the standard bypass for PUBLIC sites.
            frame.src = `https://docs.google.com/viewer?url=${encodeURIComponent(absolutePdfUrl)}&embedded=true`;
            
            // Mask the "Pop-out" button on Google Docs Viewer to avoid accidental clicks & sluggishness
            // Show mobile-only fullscreen link
            // (Visibility now handled via CSS for better reliability)
            
            // Remove the scroll handler on mobile since the viewer has its own internal UI/scrolling
            if (scrollEl) scrollEl.removeEventListener('scroll', updateThumb);
            const sb = win.querySelector('#resume-scrollbar');
            if (sb) sb.style.display = 'none'; // Hide the retro custom scrollbar on mobile
            frame.style.height = '100%'; // Allow the viewer to fill the window
            
            // Enable smooth scroll on mobile container
            scrollEl.style.overflowY = 'auto';
            scrollEl.style.webkitOverflowScrolling = 'touch';
            scrollEl.style.height = '100%';
        } else {
            // Local dev or non-mobile: use standard iframe. 
            // Note: Android browsers on localhost will likely trigger a download instead of in-window view.
            frame.src = iframeUrl;
        }
    }

    // Simplified logic: Assume PDF exists but provide a way to check if possible
    setWindowProgress('resume', 10);
    if (window.location.protocol === 'file:') {
        // On file:// we can't fetch, so we just trust the iframe
        setWindowProgress('resume', 100);
        if (wrapper) wrapper.classList.remove('hidden');
        if (notFound) notFound.classList.add('hidden');
    } else {
        fetch(pdfUrl, { method: 'HEAD' })
            .then(res => {
                setWindowProgress('resume', 100);
                if (!res.ok) {
                    if (wrapper) wrapper.classList.add('hidden');
                    if (notFound) notFound.classList.remove('hidden');
                } else {
                    if (wrapper) wrapper.classList.remove('hidden');
                    if (notFound) notFound.classList.add('hidden');
                }
            })
            .catch(() => {
                // If fetch fails (CORS, etc.), still try to show the frame as it might work in the iframe
                setWindowProgress('resume', 100);
                if (wrapper) wrapper.classList.remove('hidden');
                if (notFound) notFound.classList.add('hidden');
            });
    }

    // Toolbar and Menu Actions
    win.addEventListener('click', (e) => {
        const target = e.target.closest('.resume-btn') || e.target.closest('.dropdown-item');
        if (!target) return;

        const action = target.dataset.action;
        if (action === 'save') {
            fetch(pdfUrl)
                .then(response => response.blob())
                .then(blob => {
                    const blobUrl = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = 'Nikhil_Sahni_Resume.pdf';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(blobUrl);
                })
                .catch(err => {
                    console.error("Direct download failed, falling back to new tab:", err);
                    window.open(pdfUrl, '_blank');
                });
        }
        else if (action === 'print') {
            try {
                frame.contentWindow.focus();
                frame.contentWindow.print();
            } catch (err) {
                window.open(pdfUrl, '_blank');
            }
        } else if (action === 'exit') {
            closeWindow(win.dataset.appId);
        } else if (action === 'zoom') {
            // Toggle zoom: scale up/down the iframe content via CSS
            const isZoomed = frame.classList.toggle('zoomed');
            if (isZoomed) {
                frame.style.transformOrigin = 'top left';
                frame.style.transform = 'scale(1.25)';
                frame.style.width = '80%';
                frame.style.height = '80%';
            } else {
                frame.style.transform = '';
                frame.style.width = '';
                frame.style.height = '';
            }
        }
    });

    // Handle Print Button Click via Toolbar
    const printBtn = win.querySelector('#resume-print-btn');
    if (printBtn) {
        printBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            try {
                frame.contentWindow.focus();
                frame.contentWindow.print();
            } catch (err) {
                window.open(pdfUrl, '_blank');
            }
        });
    }
}

function initDoom(win) {
    const iframe = win.querySelector('#doom-iframe');
    const loading = win.querySelector('#doom-loading');
    const loadBar = win.querySelector('#doom-load-bar');
    const fsBtn = win.querySelector('#doom-fullscreen-btn');

    let barInterval = null;
    if (loadBar) {
        let pct = 0;
        barInterval = setInterval(() => {
            pct = Math.min(pct + Math.random() * 18, 90);
            loadBar.style.width = pct + '%';
        }, 200);
    }

    // Hide overlay once iframe finishes loading
    if (iframe) {
        iframe.addEventListener('load', () => {
            if (barInterval) clearInterval(barInterval);
            if (loadBar) loadBar.style.width = '100%';
            setTimeout(() => {
                if (loading) {
                    loading.style.opacity = '0';
                    setTimeout(() => { if (loading) loading.style.display = 'none'; }, 600);
                }
            }, 500);
        });
    }

    // Full Screen via Game menu
    if (fsBtn) {
        fsBtn.addEventListener('click', () => {
            if (iframe) {
                if (iframe.requestFullscreen) iframe.requestFullscreen();
                else if (iframe.webkitRequestFullscreen) iframe.webkitRequestFullscreen();
            }
        });
    }
}

function initContact(win) {
    const fromInput = win.querySelector('#contact-from');
    const subjectInput = win.querySelector('#contact-subject');
    const messageInput = win.querySelector('#contact-message');
    const sendBtn = win.querySelector('#contact-send-btn');
    const statusText = win.querySelector('.contact-statusbar span');

    function validate() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isEmailValid = emailRegex.test(fromInput.value.trim());
        const isFormFilled = fromInput.value.trim() && subjectInput.value.trim() && messageInput.value.trim();

        if (isEmailValid && isFormFilled) {
            sendBtn.classList.remove('disabled');
        } else {
            sendBtn.classList.add('disabled');
        }
    }

    if (fromInput) fromInput.addEventListener('input', validate);
    if (subjectInput) subjectInput.addEventListener('input', validate);
    if (messageInput) messageInput.addEventListener('input', validate);

    win.addEventListener('click', (e) => {
        const target = e.target.closest('.contact-btn') || e.target.closest('.dropdown-item');
        if (!target) return;

        const action = target.dataset.action;
        if (action === 'send' && !target.classList.contains('disabled')) {
            // Update UI to sending state
            sendBtn.classList.add('disabled');
            if (statusText) statusText.innerText = "Sending message...";

            const formData = {
                access_key: "d9d2cc0a-5d99-476b-861a-d82dfce76b8d",
                name: "Portfolio Visitor",
                email: fromInput.value,
                subject: subjectInput.value,
                message: messageInput.value,
                from_name: "XP Portfolio"
            };

            const WEB3FORMS_URL = "https://api.web3forms.com/submit";

            fetch(WEB3FORMS_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(formData)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showBalloon("Message Sent", "Your message to Nikhil has been delivered successfully!");
                        // Close the contact window
                        closeWindow(win.querySelector('.close-btn'));
                    } else {
                        throw new Error(data.message || "Failed to send");
                    }
                })
                .catch(err => {
                    console.error("Mail error:", err);
                    if (statusText) statusText.innerText = "Error sending message. Please try again.";
                    sendBtn.classList.remove('disabled');

                    // Fallback to mailto link if request fails
                    const confirmFallback = confirm("Automatic sending failed (" + err.message + "). Would you like to open your default email app instead?");
                    if (confirmFallback) {
                        const to = "nikhilsahni240@gmail.com";
                        const subject = encodeURIComponent(subjectInput.value);
                        const body = encodeURIComponent(`From: ${fromInput.value}\n\n${messageInput.value}`);
                        window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
                    }
                });

        } else if (action === 'new') {
            if (fromInput) fromInput.value = '';
            if (subjectInput) subjectInput.value = '';
            if (messageInput) messageInput.value = '';
            if (statusText) statusText.innerText = "Compose a message to Nikhil";
            validate();
        } else if (action === 'linkedin') {
            showSocialPopup('linkedin', 'LinkedIn', 'https://linkedin.com/in/nikhilsahni240');
        }
    });
}

function showSocialPopup(platform, displayName, url) {
    const overlay = document.createElement('div');
    overlay.className = 'social-popup-overlay';

    const iconClass = platform.toLowerCase();

    overlay.innerHTML = `
        <div class="social-popup-window">
            <div class="social-popup-header">
                <div class="social-popup-header-icon ${iconClass}"></div>
                <span class="social-popup-title">Open Link</span>
                <div class="social-popup-close" onclick="this.closest('.social-popup-overlay').remove()"></div>
            </div>
            <div class="social-popup-content">
                <div class="social-popup-icon-large ${iconClass}"></div>
                <h2 class="social-popup-main-title">Open Link</h2>
                <p class="social-popup-message">Are you sure you want to open "${displayName}"?</p>
                <div class="social-popup-buttons">
                    <button class="popup-action-btn" onclick="this.closest('.social-popup-overlay').remove()">Cancel</button>
                    <button class="popup-action-btn" onclick="window.open('${url}', '_blank'); this.closest('.social-popup-overlay').remove()">Visit ${displayName}</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}
function initMusicPlayer(win) {
    const tracks = ['Japenese Lofi Rain.mp3', 'Lofi Rain Music.mp3'];
    let currentTrackIndex = 0;
    const basePath = 'assets/music/Music/';
    let audio = new Audio();
    window._musicPlayerAudio = audio; // expose globally so closeWindow can stop it

    // 0: Off, 1: Loop All, 2: Loop One
    let loopState = 0;
    let volume = 1.0;

    const playPauseBtn = win.querySelector('.play-btn');
    const prevBtn = win.querySelector('.skip-left');
    const nextBtn = win.querySelector('.skip-right');
    const volUpBtn = win.querySelector('.vol-up');
    const volDownBtn = win.querySelector('.vol-down');

    const trackTitleDisplay = win.querySelector('#mp-track-title');
    const trackArtistDisplay = win.querySelector('#mp-track-artist');
    const statusDisplay = win.querySelector('#mp-status-display');
    const artWrapper = win.querySelector('#mp-art-wrapper');

    // Web Audio API setup for visualizer
    let audioCtx;
    let analyser;
    let source;
    let visualizerFrameId;

    function initAudioContext() {
        if (window.location.protocol === 'file:') return false; // Mute bug in file:// protocol

        if (!audioCtx) {
            try {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                source = audioCtx.createMediaElementSource(audio);
                source.connect(analyser);
                analyser.connect(audioCtx.destination);
            } catch (e) {
                console.error("Audio API init error", e);
                return false;
            }
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return true;
    }

    function startVisualizer() {
        if (!analyser) return;

        artWrapper.parentElement.classList.add('mp-audio-active');

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        function renderFrame() {
            if (audio.paused) {
                artWrapper.style.transform = 'scale(1)';
                artWrapper.style.boxShadow = '';
                return;
            }

            visualizerFrameId = requestAnimationFrame(renderFrame);
            analyser.getByteFrequencyData(dataArray);

            // Calculate bass average for pulse
            let bassSum = 0;
            for (let i = 0; i < 10; i++) {
                bassSum += dataArray[i];
            }
            let bassAvg = bassSum / 10;

            // Scale between 1 and 1.15
            let scale = 1 + (bassAvg / 255) * 0.15;
            artWrapper.style.transform = `scale(${scale})`;

            // Wrapper shadow
            artWrapper.style.boxShadow = `0 0 ${15 + bassAvg / 5}px rgba(0, 150, 255, ${0.4 + (bassAvg / 255) * 0.6})`;
        }

        renderFrame();
    }

    function stopVisualizer() {
        if (visualizerFrameId) cancelAnimationFrame(visualizerFrameId);
        artWrapper.parentElement.classList.remove('mp-audio-active');
        artWrapper.parentElement.classList.remove('mp-audio-mock-active');
        artWrapper.style.transform = 'scale(1)';
        artWrapper.style.boxShadow = '0 0 15px rgba(0,0,0,0.8)';
    }

    // ----------- EQ Color Cycling -----------
    const neonPalette = [
        ['#ff4dff', 'rgba(255,77,255,0.7)'],
        ['#00ccff', 'rgba(0,204,255,0.7)'],
        ['#aaff00', 'rgba(170,255,0,0.7)'],
        ['#ff8c00', 'rgba(255,140,0,0.7)'],
        ['#ff0066', 'rgba(255,0,102,0.7)'],
        ['#00ffaa', 'rgba(0,255,170,0.7)'],
        ['#ffff00', 'rgba(255,255,0,0.7)'],
        ['#00d2ff', 'rgba(0,210,255,0.7)'],
        ['#ff4444', 'rgba(255,68,68,0.7)'],
        ['#aa44ff', 'rgba(170,68,255,0.7)'],
        ['#44ffcc', 'rgba(68,255,204,0.7)'],
        ['#ff8844', 'rgba(255,136,68,0.7)'],
        ['#ff2299', 'rgba(255,34,153,0.7)'],
        ['#33ff33', 'rgba(51,255,51,0.7)'],
        ['#66aaff', 'rgba(102,170,255,0.7)'],
    ];

    let colorCycleInterval = null;

    function startColorCycle() {
        const bars = artWrapper.querySelectorAll('.eq-bar');
        if (!bars.length) return;

        colorCycleInterval = setInterval(() => {
            // Shuffle palette copy
            const shuffled = [...neonPalette].sort(() => Math.random() - 0.5);
            bars.forEach((bar, i) => {
                const [color, glow] = shuffled[i % shuffled.length];
                bar.style.setProperty('--eq-color', color);
                bar.style.setProperty('--eq-glow', glow);
                // Also update background directly so LEDs redraw
                bar.style.background = `repeating-linear-gradient(0deg, ${color}, ${color} 4px, transparent 4px, transparent 6px)`;
            });
        }, 1800); // Shift colors every 1.8s for a smooth matrix feel
    }

    function stopColorCycle() {
        if (colorCycleInterval) {
            clearInterval(colorCycleInterval);
            colorCycleInterval = null;
        }
    }


    function updateStatusDisplay() {
        const loopStr = loopState === 0 ? 'Off' : (loopState === 1 ? 'All' : 'One');
        statusDisplay.innerText = `Vol: ${Math.round(volume * 100)}% | Loop: ${loopStr} (Click to change)`;
    }

    function loadTrack(index, autoPlay = true) {
        if (tracks.length === 0) return;
        const trackName = tracks[index];
        audio.src = basePath + trackName;
        audio.load();

        trackTitleDisplay.innerText = trackName.replace('.mp3', '');
        trackArtistDisplay.innerText = "Unknown Artist";

        if (autoPlay) {
            playAudio();
        }
    }

    function playAudio() {
        let useVisualizer = initAudioContext();

        audio.play().then(() => {
            if (useVisualizer) {
                startVisualizer();
            } else {
                artWrapper.parentElement.classList.add('mp-audio-mock-active');
            }
            startColorCycle();
        }).catch(err => {
            console.log("Playback error:", err);
            alert("Could not play track. If you are opening index.html directly from a folder, try running a local web server (like VSCode Live Server). Error: " + err.message);
        });
    }

    function pauseAudio() {
        audio.pause();
        stopVisualizer();
        stopColorCycle();
    }

    playPauseBtn.addEventListener('click', () => {
        if (audio.paused) {
            playAudio();
        } else {
            pauseAudio();
        }
    });

    prevBtn.addEventListener('click', () => {
        currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
        loadTrack(currentTrackIndex);
    });

    nextBtn.addEventListener('click', () => {
        currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
        loadTrack(currentTrackIndex);
    });

    volUpBtn.addEventListener('click', () => {
        volume = Math.min(1.0, volume + 0.1);
        audio.volume = volume;
        updateStatusDisplay();
    });

    volDownBtn.addEventListener('click', () => {
        volume = Math.max(0.0, volume - 0.1);
        audio.volume = volume;
        updateStatusDisplay();
    });

    // 3D Click Effects
    const btnOverlay = win.querySelector('.btn-overlay');

    function addPressEffect(btn, overlayClass, scaleBtn = false) {
        btn.addEventListener('pointerdown', (e) => {
            if (overlayClass) btnOverlay.classList.add(overlayClass);
            if (scaleBtn) btn.classList.add('pressed');
        });

        const removeEffect = () => {
            if (overlayClass) btnOverlay.classList.remove(overlayClass);
            if (scaleBtn) btn.classList.remove('pressed');
        };

        btn.addEventListener('pointerup', removeEffect);
        btn.addEventListener('pointerleave', removeEffect);
        btn.addEventListener('pointercancel', removeEffect);
    }

    addPressEffect(playPauseBtn, null, true);
    addPressEffect(prevBtn, 'left');
    addPressEffect(nextBtn, 'right');
    addPressEffect(volUpBtn, 'up');
    addPressEffect(volDownBtn, 'down');

    // Handle end of track
    audio.addEventListener('ended', () => {
        if (loopState === 2) {
            audio.currentTime = 0;
            playAudio();
        } else if (loopState === 1) {
            nextBtn.click();
        } else {
            // Loop Off: Stop if at the end of the playlist, otherwise next
            if (currentTrackIndex < tracks.length - 1) {
                nextBtn.click();
            } else {
                pauseAudio();
            }
        }
    });

    // Provide a way to toggle loop by clicking status display
    statusDisplay.addEventListener('click', () => {
        loopState = (loopState + 1) % 3;
        updateStatusDisplay();
    });
    statusDisplay.style.cursor = 'pointer';
    statusDisplay.title = 'Click to toggle loop mode';

    // Hook window exit to stop audio
    win.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.window-controls .close')) {
            pauseAudio();
        }
    });

    // Initialization
    if (tracks.length > 0) {
        loadTrack(0, false);
    }
    updateStatusDisplay();
}


function initImageViewer(win) {
    const images = [
        'anime wallpaper.png',
        'classic wallpaper.jpg',
        'code.png',
        'wallpaper.png'
    ];
    let currentIndex = 0;
    const basePath = 'assets/users/Nikhil/Assets/';

    const imgDisplay = win.querySelector('#iv-current-img');
    const statusText = win.querySelector('#iv-status-text');
    const backBtn = win.querySelector('#iv-back-btn');
    const nextBtn = win.querySelector('#iv-next-btn');
    const zoomBtn = win.querySelector('#iv-zoom-btn');

    function updateDisplay() {
        if (images.length === 0) return;
        const fileName = images[currentIndex];

        setWindowProgress('images', 10);

        const tempImg = new Image();
        tempImg.onload = () => {
            setWindowProgress('images', 100);
            imgDisplay.src = basePath + fileName;
            statusText.innerText = fileName;
        };
        tempImg.onerror = () => {
            setWindowProgress('images', 100);
            statusText.innerText = 'Error loading ' + fileName;
        };
        tempImg.src = basePath + fileName;

        // Reset zoom on change
        imgDisplay.style.transform = 'scale(1)';
        imgDisplay.dataset.zoomed = 'false';
    }

    if (backBtn) {
        backBtn.onclick = () => {
            currentIndex = (currentIndex - 1 + images.length) % images.length;
            updateDisplay();
        };
    }

    if (nextBtn) {
        nextBtn.onclick = () => {
            currentIndex = (currentIndex + 1) % images.length;
            updateDisplay();
        };
    }

    if (zoomBtn) {
        zoomBtn.onclick = () => {
            const isZoomed = imgDisplay.dataset.zoomed === 'true';
            if (isZoomed) {
                imgDisplay.style.transform = 'scale(1)';
                imgDisplay.dataset.zoomed = 'false';
                imgDisplay.style.cursor = 'zoom-in';
            } else {
                imgDisplay.style.transform = 'scale(1.5)';
                imgDisplay.dataset.zoomed = 'true';
                imgDisplay.style.cursor = 'zoom-out';
            }
        };
    }

    if (imgDisplay) {
        imgDisplay.onclick = () => {
            if (zoomBtn) zoomBtn.click();
        };
    }

    const saveBtn = win.querySelector('#iv-save-btn');
    if (saveBtn) {
        saveBtn.onclick = () => {
            if (images.length === 0) return;
            const fileName = images[currentIndex];
            const fullPath = basePath + fileName;
            const desktop = document.getElementById('desktop');
            if (desktop) {
                desktop.style.backgroundImage = `url('${fullPath}')`;
                desktop.style.backgroundSize = 'cover';
                desktop.style.backgroundPosition = 'center';

                statusText.innerText = `Wallpaper set to: ${fileName}`;
                setTimeout(() => {
                    statusText.innerText = fileName;
                }, 3000);
            }
        };
    }

    win.addEventListener('click', (e) => {
        const target = e.target.closest('.dropdown-item');
        if (!target) return;

        const action = target.dataset.action;
        if (action === 'exit') {
            closeWindow(win.dataset.appId);
        }
    });

    // Initialize first image
    if (images.length > 0) {
        updateDisplay();
    }
}

// ===================================================
// PROJECTS EXPLORER
// ===================================================
function initProjectsExplorer(win) {
    // --- COLOR PALETTES for card thumbnails (company-unique) ---
    const thumbColors = {
        'Indegene': ['#0d2137', '#1a4a7a', '#0f6cbd'],
        'Fillip Technologies': ['#1a0d2e', '#3a1a5c', '#7b2ff7'],
        'Mojito Labs': ['#0d2318', '#1a5c34', '#2eb85c'],
        'DG Digital': ['#2d1200', '#7a3005', '#e05c00'],
        'RV Online Gaming': ['#2d002d', '#7a007a', '#e000e0'],
        'Personal': ['#1a1a1a', '#333', '#555'],
    };


    console.log("INIT_PROJECTS_EXPLORER_START", win.dataset.appId);

    // --- PROJECT DATA ---
    const projects = [
        {
            id: 'xp-portfolio',
            title: 'XP Portfolio',
            company: 'Personal',
            url: '#',
            tags: ['Web', 'UI/UX'],
            brief: 'A Windows XP-inspired browser-based portfolio OS.',
            desc: 'Built entirely in vanilla HTML, CSS and JavaScript. Features multi-window management, boot sequence, taskbar, start menu, music player, media player, and pixel-perfect animations to recreate the classic Windows XP experience.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/xp/1.png' },
                { img: 'assets/images/MyProjects/Personal/xp/2.png' },
                { img: 'assets/images/MyProjects/Personal/xp/3.png' },
                { img: 'assets/images/MyProjects/Personal/xp/4.png' }
            ]
        },
        {
            id: '404-error',
            title: '404 Error Page',
            company: 'Personal',
            url: 'https://nik67.github.io/404_error/',
            tags: ['Web', 'Design'],
            brief: 'A custom designed 404 error page.',
            desc: 'A creatively designed missing page layout with a cohesive aesthetic.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/404/404.png' }
            ]
        },
        {
            id: 'glassmorphic-clock',
            title: 'Glassmorphic Clock',
            company: 'Personal',
            url: 'https://nik67.github.io/clock/',
            tags: ['Web', 'CSS'],
            brief: 'A modern clock design using glassmorphism.',
            desc: 'A clean clock UI built with advanced CSS backdrop-filter techniques for a frosted glass effect.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/Clock/glasmorphic clock.png' }
            ]
        },
        {
            id: 'color-parrot',
            title: 'Color the Parrot',
            company: 'Personal',
            url: 'https://nik67.github.io/color_the_parrot/',
            tags: ['Web', 'Interactive'],
            brief: 'An interactive coloring tool for an SVG parrot.',
            desc: 'An application allowing users to pick a color from a palette and interactively color in different sections of a highly detailed parrot SVG.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/color pallet/color parrot.png' }
            ]
        },
        {
            id: 'retro-player',
            title: 'CSS Music Player',
            company: 'Personal',
            url: 'https://nik67.github.io/record_player/',
            tags: ['Web', 'Creative'],
            brief: 'A retro record player UI built with CSS.',
            desc: 'A richly detailed music player interface resembling a turntable, demonstrating advanced CSS styling.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/recorder/css-record player.png' }
            ]
        },
        {
            id: 'swing-art',
            title: 'SVG Swing Animation',
            company: 'Personal',
            url: 'https://nik67.github.io/swing-over-tree/',
            tags: ['Animation', 'SVG'],
            brief: 'An animated scene of a girl on a tree swing.',
            desc: 'Smooth CSS and SVG animations bringing a picturesque vector art scene to life.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/swing/swing.png' }
            ]
        },
        {
            id: 'gushwork',
            title: 'gushwork',
            company: 'Personal',
            url: 'https://nik67.github.io/gushwork/',
            tags: ['Web', 'App'],
            brief: 'A fun internal guessing game application.',
            desc: 'An interactive web app featuring multi-step gamified UI and responsive design elements.',
            slides: [
                { img: 'assets/images/MyProjects/Personal/guswork/1.png' },
                { img: 'assets/images/MyProjects/Personal/guswork/2.png' },
                { img: 'assets/images/MyProjects/Personal/guswork/3.png' },
                { img: 'assets/images/MyProjects/Personal/guswork/4.png' },
                { img: 'assets/images/MyProjects/Personal/guswork/5.png' }
            ]
        },
        {
            id: 'gilead-portal',
            title: 'Gilead Portal',
            company: 'Indegene',
            url: 'https://www.gilead.com/',
            tags: ['Web', 'React'],
            brief: 'Healthcare CMS portal for medical content management.',
            desc: 'Developed a large-scale CMS(SiteCore) for clinical content workflows. Implemented dynamic form builders, role-based access, and audit trail features using Bootstrap HTML5, CSS3, JavaScript and Node.js. Collaborated closely with UX teams for accessibility compliance.',
            slides: [
                { img: 'assets/images/MyProjects/Indegene/Gilead/gi1.png' },
                { img: 'assets/images/MyProjects/Indegene/Gilead/gi2.png' },
                { img: 'assets/images/MyProjects/Indegene/Gilead/gi3.png' },
                { img: 'assets/images/MyProjects/Indegene/Gilead/gi4.png' },
                { img: 'assets/images/MyProjects/Indegene/Gilead/gi5.png' }
            ]
        },
        {
            id: 'email-builder',
            title: 'Email Template Engine',
            company: 'Indegene',
            tags: ['Web', 'Design'],
            brief: 'Drag-and-drop email builder for pharma campaigns.',
            desc: 'Built a visual drag-and-drop email template system that exports valid HTML emails. Used a custom block editor with conditional rendering rules for personalized pharma marketing content.',
            slides: [
                { img: 'assets/images/MyProjects/Indegene/Emailer/Emailer1.png' },
                { img: 'assets/images/MyProjects/Indegene/Emailer/Emailer2.png' },
                { img: 'assets/images/MyProjects/Indegene/Emailer/Emailer3.png' },
            ]
        },
        {
            id: 'game-lobby',
            title: 'Game Lobby UI',
            company: 'RV Online Gaming',
            tags: ['Web', 'UI/UX', 'WebSocket'],
            brief: 'Real-time multiplayer game lobby interface.',
            desc: 'Developed a high-performance game lobby featuring real-time state synchronization via WebSockets. Implemented responsive player avatars, animated chip stacks, and dynamic game-state indicators for a seamless cross-platform user experience.',
            slides: [
                { img: 'assets/images/MyProjects/RV online gaming/pokermagnet.png' },
            ]
        },
        {
            id: 'livofy-brand',
            title: 'Livofy Brand website',
            company: 'Mojito Labs',
            url: 'https://www.livofy.com/',
            tags: ['Web', 'Design'],
            brief: 'Marketing website and landing pages for Mojito Labs.',
            desc: 'Designed and developed the full marketing website for Mojito Labs. Created reusable component library, implemented animated hero sections, parallax scrolling, and mobile-first responsive layouts.',
            slides: [
                { img: 'assets/images/MyProjects/Mojitolabs/brand website/l1.png' },
                { img: 'assets/images/MyProjects/Mojitolabs/brand website/l2.png' },
                { img: 'assets/images/MyProjects/Mojitolabs/brand website/l3.png' },
            ]
        },
        {
            id: 'skill-to-will',
            title: 'Skill to Will',
            company: 'Mojito Labs',
            url: 'https://www.skilltowill.com/',
            tags: ['Web', 'Dashboard'],
            brief: 'Internal client reporting and project management portal.',
            desc: 'Built a client-facing dashboard for project tracking, invoice management, and deliverable reviews. Used a modular component architecture for easy customization per client brand.',
            slides: [
                { img: 'assets/images/MyProjects/Mojitolabs/skilltowill/s1.png' },
                { img: 'assets/images/MyProjects/Mojitolabs/skilltowill/s2.png' },
                { img: 'assets/images/MyProjects/Mojitolabs/skilltowill/s3.png' },
            ]
        },
        {
            id: 'alkarim-university',
            title: 'Alkarim University',
            company: 'DG Digital',
            url: 'https://www.alkarimuniversity.edu.in/',
            tags: ['Design', 'Video'],
            brief: 'High-impact social media content and motion graphics.',
            desc: 'Produced a series of animated social media posts, reels, and story templates for multiple brand accounts. Designed motion graphics in After Effects and exported optimized assets for Instagram, LinkedIn, and Facebook.',
            slides: [
                { img: 'assets/images/MyProjects/DG digital/alkarim1.png' },
                { img: 'assets/images/MyProjects/DG digital/alkarim2.png' },
                { img: 'assets/images/MyProjects/DG digital/alkarim3.png' },
                { img: 'assets/images/MyProjects/DG digital/alkarim4.png' }
            ]
        },
        {
            id: 'taurus-mutual-fund',
            title: 'Tarus Mutaul Fund',
            company: 'Fillip Technologies',
            url: 'https://www.taurusmutualfund.com/',
            tags: ['Web', 'UI/UX'],
            brief: 'Front-end UI for enterprise ERP system modules.',
            desc: 'Built complex data-entry forms, grid views, and workflow UIs for multiple ERP modules including HR, Inventory, and Finance. Optimized for dense data display with keyboard navigation support.',
            slides: [
                { img: 'assets/images/MyProjects/fillip/t1.png' },
                { img: 'assets/images/MyProjects/fillip/t2.png' },
                { img: 'assets/images/MyProjects/fillip/t3.png' },
                { img: 'assets/images/MyProjects/fillip/t4.png' }
            ]
        },
    ];

    const companies = ['All', 'Indegene', 'RV Online Gaming', 'Mojito Labs', 'DG Digital', 'Fillip Technologies', 'Personal'];
    const companyIcons = {
        'All': '★', 'Indegene': 'I', 'RV Online Gaming': 'R',
        'Mojito Labs': 'M', 'DG Digital': 'D', 'Fillip Technologies': 'F', 'Personal': 'P'
    };
    const companyColors = {
        'All': '#e53935', 'Indegene': '#0f6cbd', 'RV Online Gaming': '#e000e0',
        'Mojito Labs': '#2eb85c', 'DG Digital': '#e05c00', 'Fillip Technologies': '#7b2ff7', 'Personal': '#888'
    };
    const companySlug = (c) => c.toLowerCase().replace(/\s+/g, '-');

    let activeCompany = 'All';
    let activeProject = null;
    let currentSlide = 0;
    let searchVal = '';
    let cardIntervals = [];

    const nav = win.querySelector('#pe-nav');
    const grid = win.querySelector('#pe-grid');
    const listView = win.querySelector('#pe-list-view');
    const detailView = win.querySelector('#pe-detail-view');
    const addrInput = win.querySelector('#pe-address-input');
    const searchInput = win.querySelector('#pe-search');
    const sliderWrap = win.querySelector('#pe-slider-wrap');
    const detailMeta = win.querySelector('#pe-detail-meta');
    const detailDesc = win.querySelector('#pe-detail-desc');
    const sugList = win.querySelector('#pe-suggested-list');

    // --- History & State ---
    let historyStack = [];
    let historyCursor = -1;

    function pushHistory(state) {
        // Remove forward history if we're in the middle
        if (historyCursor < historyStack.length - 1) {
            historyStack = historyStack.slice(0, historyCursor + 1);
        }
        historyStack.push(state);
        historyCursor++;
        updateNavButtons();
    }

    function updateNavButtons() {
        const btnBack = win.querySelector('#pe-btn-back');
        const btnForward = win.querySelector('#pe-btn-forward');
        if (btnBack) btnBack.classList.toggle('disabled', historyCursor <= 0);
        if (btnForward) btnForward.classList.toggle('disabled', historyCursor >= historyStack.length - 1);
    }

    function navigate(state, noPush = false) {
        if (!noPush) pushHistory(state);

        if (state.type === 'company') {
            activeCompany = state.value;
            showList();
            buildNav();
            renderCards();
            updateAddress(activeCompany === 'All' ? '' : companySlug(activeCompany));
        } else if (state.type === 'project') {
            const p = projects.find(proj => proj.id === state.value);
            if (p) {
                openDetail(p, projects); // simplifying siblings to all projects for history nav
            }
        }
    }

    // --- Build sidebar nav ---
    function buildNav() {
        nav.innerHTML = '';
        companies.forEach((c, i) => {
            if (i === 1) {
                const div = document.createElement('div');
                div.className = 'pe-nav-divider';
                nav.appendChild(div);
                const label = document.createElement('div');
                label.style.cssText = 'font-size:9px;color:#444;padding:4px 12px 2px;letter-spacing:0.5px;text-transform:uppercase;';
                label.textContent = 'Companies';
                nav.appendChild(label);
            }
            const item = document.createElement('div');
            item.className = 'pe-nav-item' + (c === activeCompany ? ' active' : '');
            item.innerHTML = `<div class="pe-nav-icon" style="background:${companyColors[c]};color:#fff;">${companyIcons[c]}</div><span>${c}</span>`;
            item.addEventListener('click', () => {
                navigate({ type: 'company', value: c });
            });
            nav.appendChild(item);
        });
    }

    // --- Render cards ---
    function renderCards() {
        const filtered = projects.filter(p => {
            const matchCompany = activeCompany === 'All' || p.company === activeCompany;
            const matchSearch = !searchVal || p.title.toLowerCase().includes(searchVal) || p.company.toLowerCase().includes(searchVal) || p.tags.some(t => t.toLowerCase().includes(searchVal));
            return matchCompany && matchSearch;
        });

        // Clear existing card intervals
        cardIntervals.forEach(clearInterval);
        cardIntervals = [];

        grid.innerHTML = '';
        if (filtered.length === 0) {
            grid.innerHTML = '<div class="pe-empty">No projects found</div>';
            return;
        }

        filtered.forEach(p => {
            const colors = thumbColors[p.company] || ['#1a1a1a', '#333', '#555'];
            const card = document.createElement('div');
            card.className = 'pe-card';

            // Helper to get thumb style for a slide
            const getThumbStyle = (slide) => {
                if (slide.img) return `background-image: url('${slide.img}')`;
                if (slide.bg) return `background: ${slide.bg}`;
                return `background: linear-gradient(135deg,${colors[0]},${colors[1]},${colors[2]})`;
            };

            const firstSlide = p.slides[0];
            const hasImage = firstSlide && !!firstSlide.img;

            card.innerHTML = `
                <div class="pe-card-thumb-bg ${hasImage ? 'has-image' : ''}" style="${getThumbStyle(firstSlide)}">
                    ${p.title.substring(0, 4).toUpperCase()}
                    <div class="pe-card-count">${p.slides.length} Items</div>
                </div>
                <div class="pe-card-info">
                    <div class="pe-card-avatar" style="background:${companyColors[p.company] || '#555'}">${companyIcons[p.company] || p.company[0]}</div>
                    <div class="pe-card-text">
                        <div class="pe-card-title">${p.title}</div>
                        <div class="pe-card-sub">${p.company} &bull; ${p.tags[0]}</div>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => navigate({ type: 'project', value: p.id }));
            grid.appendChild(card);

            // Start slideshow if multiple slides
            if (p.slides.length > 1) {
                let cardIdx = 0;
                const thumbBg = card.querySelector('.pe-card-thumb-bg');
                const interval = setInterval(() => {
                    cardIdx = (cardIdx + 1) % p.slides.length;
                    const nextSlide = p.slides[cardIdx];
                    thumbBg.style.cssText = getThumbStyle(nextSlide);
                    thumbBg.classList.toggle('has-image', !!nextSlide.img);
                }, 3000);
                cardIntervals.push(interval);
            }
        });
    }

    // --- Open detail view ---
    function openDetail(p, siblings) {
        activeProject = p;
        currentSlide = 0;

        showDetail();
        updateAddress(companySlug(p.company) + '/' + p.id);

        // Slides
        const prevBtn = win.querySelector('#pe-prev');
        const nextBtn = win.querySelector('#pe-next');
        // Remove old slides
        sliderWrap.querySelectorAll('.pe-slide').forEach(s => s.remove());
        const colors = thumbColors[p.company] || ['#1a1a1a', '#333', '#555'];
        p.slides.forEach((slide, i) => {
            const el = document.createElement('div');
            el.className = 'pe-slide' + (i === 0 ? ' active' : '');
            if (slide.img) {
                el.style.backgroundImage = `url('${slide.img}')`;
            } else {
                el.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})`;
                el.innerHTML = `<span style="font-size:52px;font-weight:900;color:rgba(255,255,255,0.15);">${slide.label}</span>`;
            }
            sliderWrap.insertBefore(el, prevBtn);
        });

        // Dots logic
        function goSlide(n) {
            const slides = sliderWrap.querySelectorAll('.pe-slide');
            const dots = detailMeta.querySelectorAll('.pe-dot');
            if (!slides.length) return;
            currentSlide = (n + slides.length) % slides.length;
            slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
            dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
        }

        prevBtn.onclick = () => goSlide(currentSlide - 1);
        nextBtn.onclick = () => goSlide(currentSlide + 1);

        // Meta bar
        const dotsHtml = p.slides.map((_, i) => `<div class="pe-dot${i === 0 ? ' active' : ''}" data-i="${i}"></div>`).join('');
        const tagsHtml = p.tags.map((t, i) => `<span class="pe-tag${i === 0 ? ' highlight' : ''}">${t}</span>`).join('');
        detailMeta.innerHTML = `
            <div class="pe-detail-avatar" style="background:${companyColors[p.company] || '#555'}">${companyIcons[p.company]}</div>
            <div class="pe-detail-name">${p.title}</div>
            <div class="pe-detail-dots">${dotsHtml}</div>
            <div class="pe-detail-tags">${tagsHtml}</div>
        `;
        detailMeta.querySelectorAll('.pe-dot').forEach(d => {
            d.addEventListener('click', () => goSlide(parseInt(d.dataset.i)));
        });

        // Description
        let linkHtml = '';
        if (p.url) {
            linkHtml = `<div class="pe-brief-row"><span class="pe-brief-label">Link:</span><span><a href="${p.url}" target="_blank" style="color: #3f8cf3; text-decoration: underline; font-weight: bold;">View Project &nearr;</a></span></div>`;
        }

        detailDesc.innerHTML = `
            <div class="pe-brief-row"><span class="pe-brief-label">Brief:</span><span>${p.brief}</span></div>
            <div class="pe-brief-row"><span class="pe-brief-label">Desc:</span><span>${p.desc}</span></div>
            ${linkHtml}
        `;

        // Suggested
        const others = projects.filter(q => q.id !== p.id).slice(0, 5);
        sugList.innerHTML = '';
        others.forEach(q => {
            const qColors = thumbColors[q.company] || ['#1a1a1a', '#333', '#555'];
            const item = document.createElement('div');
            item.className = 'pe-sug-item';
            item.innerHTML = `
                <div class="pe-sug-thumb" style="background:linear-gradient(135deg,${qColors[0]},${qColors[1]})">${q.title.substring(0, 3).toUpperCase()}</div>
                <div class="pe-sug-info">
                    <div class="pe-sug-title">${q.title}</div>
                    <div class="pe-sug-sub">${q.company} &bull; ${q.tags[0]}</div>
                    <div class="pe-sug-count">${q.slides.length} Items</div>
                </div>
            `;
            item.addEventListener('click', () => {
                const newSiblings = projects.filter(x => x.id !== q.id);
                openDetail(q, newSiblings);
            });
            sugList.appendChild(item);
        });

        // Next project btn
        const idx = siblings.findIndex(s => s.id === p.id);
        const nextProj = siblings[(idx + 1) % siblings.length];
        win.querySelector('#pe-next-proj').onclick = () => openDetail(nextProj, siblings);
    }

    // --- Show/hide views ---
    function showList() {
        listView.style.display = 'block';
        detailView.style.display = 'none';
        win.querySelector('#pe-back-btn').style.display = 'none'; // hide back bar in list
    }
    function showDetail() {
        listView.style.display = 'none';
        detailView.style.display = 'flex';
        win.querySelector('#pe-back-btn').style.display = 'block'; // show back bar in detail
    }

    function updateAddress(path) {
        if (addrInput) addrInput.value = `https://www.myprojects.com/${path}`;
    }

    // --- Toolbar Events ---
    // Home and Fav are disabled as per user request

    win.querySelector('#pe-btn-back').onclick = () => {
        if (historyCursor > 0) {
            historyCursor--;
            navigate(historyStack[historyCursor], true);
            updateNavButtons();
        }
    };

    win.querySelector('#pe-btn-forward').onclick = () => {
        if (historyCursor < historyStack.length - 1) {
            historyCursor++;
            navigate(historyStack[historyCursor], true);
            updateNavButtons();
        }
    };

    win.querySelector('#pe-btn-theme').onclick = () => {
        const root = win.querySelector('#pe-root');
        root.classList.toggle('pe-light-theme');
        // also toggle the icon if needed, but for now just toggle class
    };

    // Favorites is disabled as per user request

    win.querySelector('#pe-back-btn').addEventListener('click', () => {
        navigate({ type: 'company', value: activeCompany });
    });

    searchInput.addEventListener('input', () => {
        searchVal = searchInput.value.trim().toLowerCase();
        renderCards();
    });

    // --- Init ---
    buildNav();
    renderCards();
    showList();
    pushHistory({ type: 'company', value: 'All' });

    // --- Sidebar Toggle ---
    const sidebar = win.querySelector('.pe-sidebar');
    const toggle = win.querySelector('.pe-sidebar-toggle');
    if (toggle && sidebar) {
        toggle.onclick = (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('collapsed');
        };
    }

    // --- Right Sidebar Toggle ---
    const rightSidebar = win.querySelector('.pe-detail-right');
    const rightToggle = win.querySelector('.pe-detail-right-toggle');
    if (rightToggle && rightSidebar) {
        rightToggle.onclick = (e) => {
            e.stopPropagation();
            rightSidebar.classList.toggle('collapsed');
        };
    }
}

function toggleExplorerMenu(el) {
    const parent = el.closest('.menu-item');
    if (!parent || parent.classList.contains('disabled')) return;

    const isOpen = parent.classList.contains('menu-open');

    // Close all other menus
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('menu-open');
    });

    if (!isOpen) {
        parent.classList.add('menu-open');
    }
}

// Global click listener to close menus when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.menu-item')) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('menu-open');
        });
    }
});

// Fullscreen Toggle Logic
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.fullscreenElement) {
        document.exitFullscreen();
    }
});
