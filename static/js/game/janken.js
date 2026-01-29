// =========================
//  じゃんけんゲーム
// =========================
console.log("janken.js loaded");

document.addEventListener('DOMContentLoaded', () => {

// ゲーム状態管理

const gameState = {
    playerScore: 0,
    computerScore: 0,
    winStreak: 0,
    isPlaying: false,
    playerChoice: null,
    computerChoice: null,
    result: null
};

// 要素取得
const choiceButtons = document.querySelectorAll('.choice-btn');
const playerScoreEl = document.getElementById('player-score');
const computerScoreEl = document.getElementById('computer-score');
const gameStatusEl = document.getElementById('game-status');
const jankenResultEl = document.getElementById('janken-result');
const playerHandEl = document.getElementById('player-hand');
const computerHandEl = document.getElementById('computer-hand');
const resultMessageEl = document.getElementById('result-message');
const playAgainBtn = document.getElementById('play-again-btn');

// サウンド取得
const sfxWin = document.getElementById('sfx-win');
const sfxLose = document.getElementById('sfx-lose');
const sfxDraw = document.getElementById('sfx-draw');

// 手の絵文字マッピング
const handEmojis = {
    rock: '✊',
    scissors: '✌️',
    paper: '✋'
};

const handNames = {
    rock: 'グー',
    scissors: 'チョキ',
    paper: 'パー'
};

// =========================
//  イベント登録
// =========================
choiceButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const choice = button.dataset.choice;
        playRound(choice);
    });
});

playAgainBtn.addEventListener('click', resetRound);

// =========================
//  メイン処理
// =========================
function playRound(playerChoice) {
    if (gameState.isPlaying) return;
    
    gameState.isPlaying = true;
    gameState.playerChoice = playerChoice;

    // ボタンを一時的に無効化
    choiceButtons.forEach(btn => btn.disabled = true);

    // フラッシュエフェクト
    createFlash();

    // プレイヤーの手を表示（アニメーション付き）
    playerHandEl.textContent = handEmojis[playerChoice];
    playerHandEl.parentElement.classList.add('hand-selected');
    playerHandEl.parentElement.classList.add('slide-in-left');

    // 選択ボタンをハイライト
    document.getElementById(`choice-${playerChoice}`).classList.add('selected');

    // コンピューターが手を選ぶ（アニメーション付き）
    animateComputerHand();

    // 遅延後に結果を計算・表示
    setTimeout(() => {
        const computerChoice = getComputerChoice();
        gameState.computerChoice = computerChoice;
        computerHandEl.textContent = handEmojis[computerChoice];
        computerHandEl.parentElement.classList.add('hand-selected');
        computerHandEl.parentElement.classList.add('slide-in-right');

        // 結果判定
        const result = judgeWinner(playerChoice, computerChoice);
        gameState.result = result;

        // スコア更新
        updateScore(result);

        // 結果表示
        showResult(result);

        // サウンド再生
        playSound(result);

        // パーティクル効果
        createParticles(result);
        
        // 爆発エフェクト
        createExplosion(result);
    }, 1500);
}

// =========================
//  コンピューター選択
// =========================
function getComputerChoice() {
    const choices = ['rock', 'scissors', 'paper'];
    const randomIndex = Math.floor(Math.random() * choices.length);
    return choices[randomIndex];
}

// =========================
//  勝敗判定
// =========================
function judgeWinner(player, computer) {
    if (player === computer) {
        return 'draw'; // あいこ
    }

    if (
        (player === 'rock' && computer === 'scissors') ||
        (player === 'scissors' && computer === 'paper') ||
        (player === 'paper' && computer === 'rock')
    ) {
        return 'win'; // プレイヤー勝ち
    }

    return 'lose'; // コンピューター勝ち
}

// =========================
//  スコア更新
// =========================
function updateScore(result) {
    if (result === 'win') {
        gameState.playerScore += 10;
        gameState.winStreak += 1;

        // 連続3勝でボーナス
        if (gameState.winStreak === 3) {
            gameState.playerScore += 30; // ボーナス
            gameState.winStreak = 0;
        }
    } else if (result === 'lose') {
        gameState.computerScore += 5;
        gameState.winStreak = 0;
    } else {
        // あいこの場合
        gameState.winStreak = 0;
    }

    // スコア表示更新（スケールアニメーション付き）
    playerScoreEl.textContent = gameState.playerScore;
    computerScoreEl.textContent = gameState.computerScore;
    
    playerScoreEl.parentElement.classList.add('score-pulse');
    setTimeout(() => {
        playerScoreEl.parentElement.classList.remove('score-pulse');
    }, 600);
}

// =========================
//  結果表示
// =========================
function showResult(result) {
    let message = '';
    let messageClass = result;

    if (result === 'win') {
        message = `あなたの勝ち！ +10ポイント`;
        if (gameState.winStreak === 0) {
            message += ' 🎉 3連勝ボーナス +30ポイント！';
        }
    } else if (result === 'lose') {
        message = `コンピューターの勝ち... +5ポイント`;
    } else {
        message = 'あいこ！ もう一度！';
    }

    resultMessageEl.textContent = message;
    resultMessageEl.className = `result-message ${messageClass}`;
    jankenResultEl.classList.add('result-show');
    jankenResultEl.style.display = 'block';
    gameStatusEl.textContent = `${handNames[gameState.playerChoice]} vs ${handNames[gameState.computerChoice]}`;
}

// =========================
//  ラウンドリセット
// =========================
function resetRound() {
    jankenResultEl.classList.remove('result-show');
    setTimeout(() => {
        jankenResultEl.style.display = 'none';
        gameState.isPlaying = false;
        gameState.playerChoice = null;
        gameState.computerChoice = null;
        gameState.result = null;
        gameStatusEl.textContent = 'コンピューターに勝ってポイントを獲得しよう！';
        
        // 手の選択状態をリセット
        document.querySelectorAll('.hand-display').forEach(el => {
            el.classList.remove('hand-selected');
        });
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('selected');
        });
    }, 300);
}

// =========================
//  コンピューター手アニメーション
// =========================
function animateComputerHand() {
    const hands = ['rock', 'scissors', 'paper'];
    let count = 0;
    
    const animationInterval = setInterval(() => {
        const randomHand = hands[Math.floor(Math.random() * hands.length)];
        computerHandEl.textContent = handEmojis[randomHand];
        
        count++;
        if (count > 8) {
            clearInterval(animationInterval);
        }
    }, 100);
}

// =========================
//  サウンド再生
// =========================
function playSound(result) {
    // 既存のサウンドが再生中なら止める
    sfxWin.pause();
    sfxLose.pause();
    sfxDraw.pause();

    // 再生位置をリセット
    sfxWin.currentTime = 0;
    sfxLose.currentTime = 0;
    sfxDraw.currentTime = 0;

    if (result === 'win') {
        sfxWin.play().catch(() => {});
    } else if (result === 'lose') {
        sfxLose.play().catch(() => {});
    } else {
        sfxDraw.play().catch(() => {});
    }
}

// =========================
//  パーティクル効果
// =========================
function createParticles(result) {
    const container = jankenResultEl;
    if (!container || result === 'draw') return;

    const colors = result === 'win' 
        ? ['#FFD700', '#FFA500', '#FF6B6B'] 
        : ['#9B59B6', '#3498DB', '#E74C3C'];
    
    const count = result === 'win' ? 50 : 30;
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.setProperty('--tx', (Math.random() - 0.5) * 300 + 'px');
        particle.style.setProperty('--ty', Math.random() * -400 - 50 + 'px');
        particle.style.width = (Math.random() * 10 + 5) + 'px';
        particle.style.height = particle.style.width;
        
        container.appendChild(particle);
        
        setTimeout(() => particle.remove(), 2000);
    }
}

// =========================
//  フラッシュエフェクト
// =========================
function createFlash() {
    const flash = document.createElement('div');
    flash.className = 'flash-overlay';
    document.body.appendChild(flash);
    
    setTimeout(() => flash.remove(), 300);
}

// =========================
//  爆発エフェクト
// =========================
function createExplosion(result) {
    if (result === 'draw') return;
    
    const resultArea = jankenResultEl;
    const colors = result === 'win' ? ['#FFD700', '#FFA500', '#FF4500'] : ['#E74C3C', '#C0392B', '#9B59B6'];
    
    for (let i = 0; i < 15; i++) {
        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        explosion.style.left = Math.random() * 100 + '%';
        explosion.style.top = Math.random() * 100 + '%';
        explosion.style.background = colors[Math.floor(Math.random() * colors.length)];
        explosion.style.setProperty('--exp-tx', (Math.random() - 0.5) * 250 + 'px');
        explosion.style.setProperty('--exp-ty', (Math.random() - 0.5) * 250 + 'px');
        
        resultArea.appendChild(explosion);
        
        setTimeout(() => explosion.remove(), 1000);
    }
}
});