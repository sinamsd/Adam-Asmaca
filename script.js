let p1 = { name: "P1", score: 0, id: 1 };
let p2 = { name: "P2", score: 0, id: 2 };
let setter, guesser, selectedWord = "", guessedLetters = [], remainingLives = 6;
const WIN_SCORE = 500;
const alphabet = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";

// Ses Yardımcı Fonksiyonu
function playSnd(id) {
    const s = document.getElementById(id);
    if(s) { s.currentTime = 0; s.play().catch(()=>{}); }
}

function goToCoinFlip() {
    p1.name = document.getElementById('p1-name').value || "OYUNCU 1";
    p2.name = document.getElementById('p2-name').value || "OYUNCU 2";
    document.getElementById('score1-label').innerText = p1.name;
    document.getElementById('score2-label').innerText = p2.name;
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('coin-screen').classList.remove('hidden');
    document.getElementById('coin-turn-text').innerText = `${p1.name}, YAZI MI TURA MI?`;
}

function flipCoin(choice) {
    const coin = document.getElementById('coin');
    const result = Math.random() < 0.5 ? 'Yazı' : 'Tura';
    document.getElementById('yazi-btn').disabled = true;
    document.getElementById('tura-btn').disabled = true;
    
    // Arka plan müziğini başlat
    playSnd('snd-bg');
    document.getElementById('snd-bg').volume = 0.2;

    coin.classList.add(result === 'Yazı' ? 'flip-heads' : 'flip-tails');

    setTimeout(() => {
        if (choice === result) { setter = p1; guesser = p2; } 
        else { setter = p2; guesser = p1; }
        document.getElementById('coin-status').innerText = `${result.toUpperCase()}! ${guesser.name} TAHMİN EDİCİ OLDU.`;
        setTimeout(showWordEntry, 2000);
    }, 3500);
}

function showWordEntry() {
    document.getElementById('coin-screen').classList.add('hidden');
    document.getElementById('word-entry-screen').classList.remove('hidden');
    document.getElementById('setter-text').innerText = `${setter.name}, KELİMEYİ GİR!`;
}

function startMainGame() {
    selectedWord = document.getElementById('secret-word-input').value.trim().toUpperCase();
    if (selectedWord.length < 2) return;
    document.getElementById('word-entry-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    document.getElementById('guesser-info').innerText = `${guesser.name} TAHMİN EDİYOR`;
    initGame();
}

function initGame() {
    remainingLives = 6;
    guessedLetters = [];
    document.getElementById('lives').innerText = remainingLives;
    for(let i=0; i<6; i++) document.getElementById(`hang-${i}`).classList.remove('opacity-100');
    createKeyboard();
    updateWordDisplay();
}

function handleGuess(letter, btn) {
    btn.disabled = true;
    if (selectedWord.includes(letter)) {
        const count = selectedWord.split(letter).length - 1;
        const pts = count * 5;
        guesser.score += pts;
        updateScoreDisplay();
        
        const animEl = document.getElementById(`plus5-p${guesser.id}`);
        animEl.innerText = `+${pts}`;
        showPointAnim(guesser.id, 'plus5');
        
        guessedLetters.push(letter);
        updateWordDisplay();
        checkWinner();
    } else {
        // Yanlış karakter basıldığında sadece çizim yapılıyor, ses yok
        const partIdx = 6 - remainingLives;
        document.getElementById(`hang-${partIdx}`).classList.add('opacity-100');
        remainingLives--;
        document.getElementById('lives').innerText = remainingLives;
        
        // Sadece son hak uyarısı (isteğe bağlı, heyecan için)
        if(remainingLives === 1) playSnd('snd-last');
        
        // Eğer haklar bittiyse (Kelimeyi yanlış bilmiş sayılır)
        if (remainingLives === 0) {
            playSnd('snd-wrong'); // İŞTE ŞİMDİ SES ÇIKIYOR
            endRound(false);
        }
    }
}

function endRound(isWon) {
    if (!isWon) {
        guesser.score = Math.max(0, guesser.score - 10);
        updateScoreDisplay();
        showPointAnim(guesser.id, 'minus10');
    }
    
    // Kelimeyi göster (bulunamadıysa)
    if(!isWon) {
        guessedLetters = selectedWord.split(''); 
        updateWordDisplay();
    }

    setTimeout(() => {
        [setter, guesser] = [guesser, setter];
        document.getElementById('game-screen').classList.add('hidden');
        showWordEntry();
    }, 3000);
}

function checkWinner() {
    if (p1.score >= WIN_SCORE || p2.score >= WIN_SCORE) {
        const winner = p1.score >= WIN_SCORE ? p1.name : p2.name;
        document.getElementById('winner-name').innerText = winner;
        document.getElementById('win-screen').classList.remove('hidden');
        document.getElementById('snd-bg').pause();
        playSnd('snd-win');
    }
}

function updateScoreDisplay() {
    document.getElementById('score1-val').innerText = p1.score;
    document.getElementById('score2-val').innerText = p2.score;
}

function showPointAnim(pId, type) {
    const el = document.getElementById(`${type}-p${pId}`);
    el.classList.add('animate-up');
    setTimeout(() => el.classList.remove('animate-up'), 1200);
}

function createKeyboard() {
    const kb = document.getElementById('keyboard');
    kb.innerHTML = '';
    alphabet.split('').forEach(l => {
        const btn = document.createElement('button');
        btn.innerText = l; btn.classList.add('letter-btn');
        btn.onclick = () => handleGuess(l, btn);
        kb.appendChild(btn);
    });
}

function updateWordDisplay() {
    const wd = document.getElementById('word-display');
    wd.innerHTML = '';
    selectedWord.split('').forEach(l => {
        const div = document.createElement('div');
        div.classList.add('word-letter');
        div.innerText = guessedLetters.includes(l) ? l : '';
        wd.appendChild(div);
    });
    if (selectedWord.split('').every(l => guessedLetters.includes(l))) setTimeout(() => endRound(true), 1000);
}