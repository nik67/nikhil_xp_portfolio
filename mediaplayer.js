/* ============================================================
   mediaplayer.js — Windows XP Media Player Logic
   Exposes: window.initMediaPlayerWidget(win)
   Playlist comes from window.MP_VIDEOS (defined in videolist.js)
   ============================================================ */

(function () {

    // ── Helpers ─────────────────────────────────────────────
    function fmt(secs) {
        if (!isFinite(secs)) return '0:00';
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    function pct(val, total) {
        if (!total) return 0;
        return Math.min(100, Math.max(0, (val / total) * 100));
    }

    // ── Main init ────────────────────────────────────────────
    function initMediaPlayerWidget(win) {
        const container = win.querySelector('.media-player-container');
        if (!container) return;

        const video        = container.querySelector('.mp-video');
        const overlay      = container.querySelector('.mp-video-overlay');
        const bigPlayBtn   = container.querySelector('.mp-big-play');
        const seekBar      = container.querySelector('.mp-seek');
        const volBar       = container.querySelector('.mp-volume');
        const timeEl       = container.querySelector('.mp-time');
        const statusText   = container.querySelector('.mp-status-text');
        const statusDot    = container.querySelector('.mp-statusbar-dot');
        const playPauseBtn = container.querySelector('.mp-play-pause');
        const prevBtn      = container.querySelector('.mp-prev');
        const nextBtn      = container.querySelector('.mp-next');
        const muteBtn      = container.querySelector('.mp-vol-icon');
        const loopBtn      = container.querySelector('.mp-loop-btn');
        const playlistEl   = container.querySelector('.mp-playlist-items');
        const toggleBtn    = container.querySelector('.mp-view-toggle');
        const closePlBtn   = container.querySelector('.mp-close-playlist');

        // Internal playlist state
        let PLAYLIST      = [];

        // ── Playlist Visibility ────────────────────────────
        function togglePlaylist(forceHide = null) {
            const isHidden = container.classList.contains('playlist-hidden');
            const shouldHide = (forceHide !== null) ? forceHide : !isHidden;
            container.classList.toggle('playlist-hidden', shouldHide);
            
            if (toggleBtn) {
                toggleBtn.textContent = shouldHide ? '☰ Show Playlist' : '☰ Hide Playlist';
            }
        }

        if (toggleBtn)  toggleBtn.addEventListener('click', () => togglePlaylist());
        if (closePlBtn) closePlBtn.addEventListener('click', () => togglePlaylist(true));

        let currentIndex  = 0;
        let isMuted       = false;
        let loopEnabled   = false;
        let isSeeking     = false;


        // ── Build playlist UI ──────────────────────────────
        function buildPlaylist() {
            playlistEl.innerHTML = '';
            PLAYLIST.forEach((item, i) => {
                const el = document.createElement('div');
                el.className = 'mp-playlist-item' + (i === currentIndex ? ' active' : '');
                el.innerHTML = `
                    <span class="mp-item-num">${i + 1}</span>
                    <div class="mp-item-info">
                        <span class="mp-item-title">${item.title}</span>
                        <span class="mp-item-dur" id="mp-dur-${i}">--:--</span>
                    </div>`;
                el.addEventListener('click', () => loadTrack(i, true));
                playlistEl.appendChild(el);
            });
        }

        // ── Load a track ───────────────────────────────────
        function loadTrack(index, autoplay = false) {
            currentIndex = index;

            // Set source directly — works on file:// with no fetch
            video.src = PLAYLIST[index].file;
            video.load();

            // Highlight active playlist item
            playlistEl.querySelectorAll('.mp-playlist-item').forEach((el, i) => {
                el.classList.toggle('active', i === index);
            });

            updateStatus('Opening: ' + PLAYLIST[index].title);
            seekBar.value = 0;
            seekBar.style.setProperty('--seek-pct', '0%');
            timeEl.textContent = '0:00 / 0:00';

            if (autoplay) {
                video.play().catch(err => {
                    console.warn('[MediaPlayer] play error:', err);
                    updateStatus('Error playing video');
                });
            }
        }

        // ── Sync seek bar with video ─────────────────────
        video.addEventListener('timeupdate', () => {
            if (isSeeking) return;
            const p = pct(video.currentTime, video.duration);
            seekBar.value = p;
            seekBar.style.setProperty('--seek-pct', p + '%');
            timeEl.textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration);
        });

        video.addEventListener('loadedmetadata', () => {
            const durEl = playlistEl.querySelector(`#mp-dur-${currentIndex}`);
            if (durEl) durEl.textContent = fmt(video.duration);
        });

        video.addEventListener('error', () => {
            const err = video.error;
            const code = err ? err.code : '?';
            updateStatus('Cannot load video (code ' + code + ')');
            console.error('[MediaPlayer] video error:', err);
        });

        // ── Play / Pause state ─────────────────────────────
        video.addEventListener('play', () => {
            playPauseBtn.textContent = '⏸';
            overlay.classList.add('hidden');
            statusDot.classList.add('playing');
            updateStatus('Playing: ' + PLAYLIST[currentIndex].title);
            
            // Auto-hide playlist when video starts
            togglePlaylist(true);
        });

        video.addEventListener('pause', () => {
            playPauseBtn.textContent = '▶';
            overlay.classList.remove('hidden');
            statusDot.classList.remove('playing');
            if (!video.ended) updateStatus('Paused');
        });

        video.addEventListener('ended', () => {
            statusDot.classList.remove('playing');
            if (loopEnabled) {
                video.currentTime = 0;
                video.play().catch(() => {});
            } else {
                const next = (currentIndex + 1) % PLAYLIST.length;
                loadTrack(next, true);
            }
        });

        video.addEventListener('waiting',  () => updateStatus('Buffering…'));
        video.addEventListener('canplay',  () => {
            if (!video.paused) updateStatus('Playing: ' + PLAYLIST[currentIndex].title);
        });

        // ── Toggle play / pause ────────────────────────────
        function togglePlayPause() {
            if (video.paused) {
                video.play().catch(err => {
                    console.warn('[MediaPlayer] play error:', err);
                    updateStatus('Error: ' + (err.message || 'Could not play'));
                });
            } else {
                video.pause();
            }
        }

        // Control bar play/pause button
        playPauseBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            togglePlayPause();
        });

        // Big overlay play button
        if (bigPlayBtn) {
            bigPlayBtn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                togglePlayPause();
            });
        }

        // Double-click video area to toggle
        video.addEventListener('dblclick', togglePlayPause);

        // ── Seek bar ──────────────────────────────────────
        seekBar.addEventListener('pointerdown',  () => { isSeeking = true; });

        seekBar.addEventListener('input', () => {
            const p = Number(seekBar.value);
            seekBar.style.setProperty('--seek-pct', p + '%');
            if (video.duration) {
                video.currentTime = (p / 100) * video.duration;
                timeEl.textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration);
            }
        });

        seekBar.addEventListener('change',   () => { isSeeking = false; });
        seekBar.addEventListener('pointerup',  () => { isSeeking = false; });
        seekBar.addEventListener('pointercancel', () => { isSeeking = false; });

        // ── Volume ────────────────────────────────────────
        volBar.value = 70;
        video.volume = 0.7;
        volBar.style.setProperty('--vol-pct', '70%');

        volBar.addEventListener('input', () => {
            const v = Number(volBar.value) / 100;
            video.volume = v;
            video.muted = (v === 0);
            volBar.style.setProperty('--vol-pct', volBar.value + '%');
            isMuted = (v === 0);
            muteBtn.textContent = isMuted ? '🔇' : (v < 0.4 ? '🔉' : '🔊');
        });

        muteBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            isMuted = !isMuted;
            video.muted = isMuted;
            muteBtn.textContent = isMuted ? '🔇' : (video.volume < 0.4 ? '🔉' : '🔊');
        });

        // ── Prev / Next ───────────────────────────────────
        prevBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (video.currentTime > 3) {
                video.currentTime = 0;
            } else {
                const prev = (currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
                loadTrack(prev, !video.paused);
            }
        });

        nextBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            const next = (currentIndex + 1) % PLAYLIST.length;
            loadTrack(next, !video.paused);
        });

        // ── Loop toggle ────────────────────────────────────
        loopBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            loopEnabled = !loopEnabled;
            loopBtn.classList.toggle('active', loopEnabled);
            loopBtn.title = loopEnabled ? 'Loop: On' : 'Loop: Off';
        });

        // ── Load playlist (internal with existence check) ───────────────────────
        async function loadPlaylist() {
            updateStatus('Updating playlist...');
            
            // 1. Dynamic load of videolist.js to bypass script caching
            try {
                await new Promise((resolve, reject) => {
                    const script = document.createElement('script');
                    script.src = 'assets/video/videolist.js?v=' + Date.now();
                    script.onload = resolve;
                    script.onerror = () => reject('Could not load videolist.js');
                    document.head.appendChild(script);
                });
            } catch (err) {
                console.warn('[MediaPlayer] videolist.js load failed (using fallback/cached):', err);
            }

            updateStatus('Searching for media...');
            
            const rawVideos = (window.MP_VIDEOS && window.MP_VIDEOS.length) ? window.MP_VIDEOS : [];
            if (rawVideos.length === 0) {
                updateStatus('No videos found in videolist.js');
                return;
            }

            const verifiedVideos = [];
            for (const item of rawVideos) {
                try {
                    // Use Fetch HEAD request for much faster/reliable existence check
                    const response = await fetch(item.file, { method: 'HEAD' });
                    if (response.ok) {
                        verifiedVideos.push(item);
                    } else {
                        console.warn('[MediaPlayer] File not found (404):', item.file);
                    }
                } catch (err) {
                    console.warn('[MediaPlayer] Existence check failed for:', item.file, err);
                    // Fallback: If fetch is blocked (CORS/local), assume it exists to be safe
                    verifiedVideos.push(item); 
                }
            }

            // Update the internal list
            PLAYLIST.splice(0, PLAYLIST.length, ...verifiedVideos);

            if (PLAYLIST.length === 0) {
                updateStatus('No playable videos found.');
                return;
            }

            buildPlaylist();
            loadTrack(0, false);
            updateStatus('Ready — ' + PLAYLIST.length + ' video(s)');
            
            // Update the count in the UI if possible
            const countEl = container.querySelector('#mp-count');
            if (countEl) countEl.textContent = PLAYLIST.length;
        }


        // ── Status helper ──────────────────────────────────
        function updateStatus(msg) {
            if (statusText) statusText.textContent = msg;
        }

        // ── Start ─────────────────────────────────────────
        // buildPlaylist(); // Now called by loadPlaylist
        // loadTrack(0, false); // Now called by loadPlaylist
        // updateStatus('Ready — ' + PLAYLIST.length + ' video(s)'); // Now called by loadPlaylist
        loadPlaylist();
    }

    // Expose globally
    window.initMediaPlayerWidget = initMediaPlayerWidget;

})();
