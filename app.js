document.addEventListener('DOMContentLoaded', () => {
    const boardEl = document.getElementById('board');
    const betInput = document.getElementById('bet-amount');
    const minesInput = document.getElementById('mines-count');
    const gridSizeSelect = document.getElementById('grid-size');
    const actionBtn = document.getElementById('action-btn');
    const multiplierEl = document.getElementById('current-multiplier');
    const profitEl = document.getElementById('potential-profit');

    let isPlaying = false;
    let grid = [];
    let diamondsRevealed = 0;
    let currentMultiplier = 1.00;

    function getGridSize() {
        return parseInt(gridSizeSelect.value);
    }

    function getTotalTiles() {
        const size = getGridSize();
        return size * size;
    }

    // Initialize an empty board
    function initBoard() {
        const size = getGridSize();
        const totalTiles = getTotalTiles();
        
        boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        boardEl.innerHTML = '';
        
        for (let i = 0; i < totalTiles; i++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            // Dynamically adjust font size for larger grids
            if (size >= 6) tile.style.fontSize = '1.5rem';
            if (size >= 7) tile.style.fontSize = '1.25rem';
            
            tile.dataset.index = i;
            tile.addEventListener('click', () => onTileClick(i));
            
            const content = document.createElement('span');
            content.classList.add('content');
            tile.appendChild(content);

            boardEl.appendChild(tile);
        }
    }

    // Calculate exact math probability based multiplier with 99% RTP
    function calculateMultiplier(mines, diamonds) {
        if (diamonds === 0) return 1.00;
        
        const totalTiles = getTotalTiles();
        const safeTiles = totalTiles - mines;
        let probability = 1;
        
        for (let i = 0; i < diamonds; i++) {
            probability *= (safeTiles - i) / (totalTiles - i);
        }
        
        const houseEdge = 0.99;
        return houseEdge / probability;
    }

    function updateGameInfo() {
        if (diamondsRevealed === 0) {
            currentMultiplier = 1.00;
        } else {
            const mines = parseInt(minesInput.value);
            currentMultiplier = calculateMultiplier(mines, diamondsRevealed);
        }

        const bet = parseFloat(betInput.value);
        const profit = bet * currentMultiplier;

        multiplierEl.textContent = `${currentMultiplier.toFixed(2)}x`;
        profitEl.textContent = `$${profit.toFixed(2)}`;

        if (diamondsRevealed > 0 && isPlaying) {
            actionBtn.textContent = `Cash Out $${profit.toFixed(2)}`;
            actionBtn.className = 'btn btn-cashout';
        } else {
            actionBtn.textContent = 'Bet';
            actionBtn.className = 'btn btn-primary';
        }
    }

    function generateMines(count) {
        const totalTiles = getTotalTiles();
        grid = Array(totalTiles).fill({ isMine: false, isRevealed: false });
        let minesPlaced = 0;
        
        // Deep copy objects so they aren't references to the same object
        grid = grid.map(() => ({ isMine: false, isRevealed: false }));

        while (minesPlaced < count) {
            const randIndex = Math.floor(Math.random() * totalTiles);
            if (!grid[randIndex].isMine) {
                grid[randIndex].isMine = true;
                minesPlaced++;
            }
        }
    }

    function startGame() {
        const minesCount = parseInt(minesInput.value);
        const betAmount = parseFloat(betInput.value);
        const totalTiles = getTotalTiles();

        if (isNaN(minesCount) || minesCount < 1 || minesCount >= totalTiles) {
            alert(`Please enter a valid number of mines (1-${totalTiles - 1}).`);
            return;
        }
        if (isNaN(betAmount) || betAmount <= 0) {
            alert('Please enter a valid bet amount.');
            return;
        }

        isPlaying = true;
        diamondsRevealed = 0;
        
        betInput.disabled = true;
        minesInput.disabled = true;
        gridSizeSelect.disabled = true;

        generateMines(minesCount);
        initBoard();
        updateGameInfo();
    }

    function cashOut() {
        if (!isPlaying || diamondsRevealed === 0) return;
        
        isPlaying = false;
        const bet = parseFloat(betInput.value);
        const profit = (bet * currentMultiplier).toFixed(2);
        
        revealAllMines(true); // show faded mines
        
        setTimeout(() => {
            alert(`You cashed out at ${currentMultiplier.toFixed(2)}x for $${profit}!`);
            resetControls();
        }, 300);
    }

    function onTileClick(index) {
        if (!isPlaying) return;
        if (grid[index].isRevealed) return;

        grid[index].isRevealed = true;
        const tileEl = boardEl.children[index];
        const contentEl = tileEl.querySelector('.content');

        if (grid[index].isMine) {
            // Game Over
            isPlaying = false;
            tileEl.classList.add('revealed', 'bomb');
            contentEl.textContent = '💣';
            
            revealAllMines(false); // full opacity for remaining mines
            
            profitEl.textContent = '$0.00';
            profitEl.style.color = 'var(--text-muted)';
            
            setTimeout(() => resetControls(), 1500);
        } else {
            // Safe Tile
            tileEl.classList.add('revealed', 'diamond');
            contentEl.textContent = '💎';
            diamondsRevealed++;
            updateGameInfo();

            // Check if won all possible diamonds
            const mines = parseInt(minesInput.value);
            if (diamondsRevealed === getTotalTiles() - mines) {
                cashOut();
            }
        }
    }

    function revealAllMines(isFaded) {
        const totalTiles = getTotalTiles();
        for (let i = 0; i < totalTiles; i++) {
            if (grid[i].isMine && !grid[i].isRevealed) {
                const tileEl = boardEl.children[i];
                const contentEl = tileEl.querySelector('.content');
                tileEl.classList.add('revealed');
                contentEl.textContent = '💣';
                
                if (isFaded) {
                    tileEl.style.opacity = '0.5';
                }
            } else if (!grid[i].isRevealed && isFaded) {
                const tileEl = boardEl.children[i];
                const contentEl = tileEl.querySelector('.content');
                tileEl.classList.add('revealed');
                contentEl.textContent = '💎';
                tileEl.style.opacity = '0.3';
            }
            // Disable interactions
            boardEl.children[i].classList.add('disabled');
        }
    }

    function resetControls() {
        betInput.disabled = false;
        minesInput.disabled = false;
        gridSizeSelect.disabled = false;
        actionBtn.textContent = 'Bet';
        actionBtn.className = 'btn btn-primary';
        profitEl.style.color = 'var(--diamond-color)';
    }

    actionBtn.addEventListener('click', () => {
        if (isPlaying && diamondsRevealed > 0) {
            cashOut();
        } else if (!isPlaying) {
            startGame();
        }
    });

    gridSizeSelect.addEventListener('change', () => {
        const totalTiles = getTotalTiles();
        minesInput.max = totalTiles - 1;
        
        if (parseInt(minesInput.value) >= totalTiles) {
            minesInput.value = totalTiles - 1;
        }
        
        if (!isPlaying) {
            initBoard(); // Re-render grid with new size
        }
    });

    // Initial render
    initBoard();

    // ================= MUSIC PLAYER LOGIC =================
    const musicInput = document.getElementById('music-input');
    const playBtn = document.getElementById('play-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const volumeSlider = document.getElementById('volume-slider');
    const currentSongEl = document.getElementById('current-song');
    
    let audio = new Audio();
    let playlist = [];
    let currentTrackIndex = 0;

    musicInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files).filter(file => file.type.startsWith('audio/'));
        if (files.length === 0) return;
        
        playlist = files;
        currentTrackIndex = 0;
        playTrack(0);
    });

    function playTrack(index) {
        if (playlist.length === 0) return;
        if (index < 0) index = playlist.length - 1;
        if (index >= playlist.length) index = 0;
        
        currentTrackIndex = index;
        const file = playlist[currentTrackIndex];
        
        const fileURL = URL.createObjectURL(file);
        audio.src = fileURL;
        audio.volume = volumeSlider.value;
        audio.play();
        
        playBtn.textContent = '⏸';
        currentSongEl.textContent = `Playing: ${file.name}`;
    }

    playBtn.addEventListener('click', () => {
        if (playlist.length === 0) return;
        if (audio.paused) {
            audio.play();
            playBtn.textContent = '⏸';
        } else {
            audio.pause();
            playBtn.textContent = '▶';
        }
    });

    nextBtn.addEventListener('click', () => playTrack(currentTrackIndex + 1));
    prevBtn.addEventListener('click', () => playTrack(currentTrackIndex - 1));
    
    volumeSlider.addEventListener('input', (e) => {
        audio.volume = e.target.value;
    });

    audio.addEventListener('ended', () => {
        playTrack(currentTrackIndex + 1);
    });

    // ================= DOOM EASTER EGG LOGIC =================
    const doomOverlay = document.getElementById('doom-overlay');
    const doomFrame = document.getElementById('doom-frame');
    const closeDoomBtn = document.getElementById('close-doom');
    
    let keySequence = '';
    const secretCode = 'doom';

    document.addEventListener('keydown', (e) => {
        // ignore if typing in inputs
        if(e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
        
        keySequence += e.key.toLowerCase();
        if (keySequence.length > secretCode.length) {
            keySequence = keySequence.slice(keySequence.length - secretCode.length);
        }
        
        if (keySequence === secretCode) {
            doomOverlay.classList.remove('hidden');
            doomFrame.src = 'https://dos.zone/player/?bundleUrl=https%3A%2F%2Fcdn.dos.zone%2Fcustom%2Fdos%2Fdoom.jsdos';
            keySequence = ''; // reset
            if (!audio.paused) {
                audio.pause();
                playBtn.textContent = '▶';
            }
        }
    });

    closeDoomBtn.addEventListener('click', () => {
        doomOverlay.classList.add('hidden');
        doomFrame.src = ''; // stop the game
    });

});
