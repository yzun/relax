// 呼吸放松游戏
class RelaxGame {
    constructor() {
        this.isRunning = false;
        this.soundEnabled = false;
        this.cycleCount = 0;
        this.currentPhase = 'idle';
        this.audioContext = null;
        this.oscillator = null;
        this.gainNode = null;
        
        this.breathCircle = document.getElementById('breathCircle');
        this.breathText = document.getElementById('breathText');
        this.ripple = document.getElementById('ripple');
        this.startBtn = document.getElementById('startBtn');
        this.soundBtn = document.getElementById('soundBtn');
        this.cycleCountEl = document.getElementById('cycleCount');
        this.tip = document.getElementById('tip');
        
        this.init();
    }
    
    init() {
        this.startBtn.addEventListener('click', () => this.toggle());
        this.soundBtn.addEventListener('click', () => this.toggleSound());
        this.createParticles();
        
        // 自动开始一次引导
        this.tip.textContent = '点击"开始放松"，跟随泡泡的节奏呼吸';
    }
    
    // 创建背景粒子
    createParticles() {
        const container = document.getElementById('particles');
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (15 + Math.random() * 20) + 's';
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.width = (4 + Math.random() * 6) + 'px';
            particle.style.height = particle.style.width;
            container.appendChild(particle);
        }
    }
    
    toggle() {
        if (this.isRunning) {
            this.stop();
        } else {
            this.start();
        }
    }
    
    start() {
        this.isRunning = true;
        this.startBtn.textContent = '停止';
        this.startBtn.style.background = 'linear-gradient(145deg, #f5576c, #f093fb)';
        this.tip.textContent = '跟随文字指引，慢慢吸气...屏息...呼气...';
        
        if (this.soundEnabled) {
            this.initAudio();
        }
        
        this.breathCycle();
    }
    
    stop() {
        this.isRunning = false;
        this.startBtn.textContent = '开始放松';
        this.startBtn.style.background = 'linear-gradient(145deg, #667eea, #764ba2)';
        this.breathText.textContent = '准备';
        this.breathCircle.className = 'circle';
        this.ripple.className = 'ripple';
        this.tip.textContent = `已完成 ${this.cycleCount} 次深呼吸，感觉好些了吗？`;
        
        if (this.audioContext) {
            this.stopAudio();
        }
    }
    
    async breathCycle() {
        while (this.isRunning) {
            // 吸气阶段 4秒
            this.currentPhase = 'inhale';
            this.breathText.textContent = '吸气';
            this.breathCircle.className = 'circle breathing-in';
            this.ripple.className = 'ripple active';
            this.playTone(300, 4);
            await this.wait(4000);
            
            if (!this.isRunning) break;
            
            // 屏息阶段 7秒
            this.currentPhase = 'hold';
            this.breathText.textContent = '屏息';
            this.breathCircle.className = 'circle breathing-hold';
            this.ripple.className = 'ripple';
            this.playTone(400, 7);
            await this.wait(7000);
            
            if (!this.isRunning) break;
            
            // 呼气阶段 8秒
            this.currentPhase = 'exhale';
            this.breathText.textContent = '呼气';
            this.breathCircle.className = 'circle breathing-out';
            this.playTone(200, 8);
            await this.wait(8000);
            
            if (!this.isRunning) break;
            
            // 完成一次循环
            this.cycleCount++;
            this.cycleCountEl.textContent = this.cycleCount;
            
            // 短暂停顿
            this.breathText.textContent = '准备';
            await this.wait(1000);
        }
    }
    
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // 音效控制
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.soundBtn.textContent = this.soundEnabled ? '🔊 关闭音效' : '🔇 开启音效';
        
        if (this.soundEnabled && this.isRunning) {
            this.initAudio();
        } else if (!this.soundEnabled && this.audioContext) {
            this.stopAudio();
        }
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('音频不支持');
        }
    }
    
    playTone(frequency, duration) {
        if (!this.soundEnabled || !this.audioContext) return;
        
        // 淡出当前音
        if (this.oscillator) {
            this.gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
            this.oscillator.stop(this.audioContext.currentTime + 0.5);
        }
        
        // 创建新音
        this.oscillator = this.audioContext.createOscillator();
        this.gainNode = this.audioContext.createGain();
        
        this.oscillator.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);
        
        this.oscillator.frequency.value = frequency;
        this.oscillator.type = 'sine';
        
        const now = this.audioContext.currentTime;
        this.gainNode.gain.setValueAtTime(0.001, now);
        this.gainNode.gain.exponentialRampToValueAtTime(0.1, now + 1);
        this.gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        this.oscillator.start(now);
        this.oscillator.stop(now + duration);
    }
    
    stopAudio() {
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
            this.oscillator = null;
            this.gainNode = null;
        }
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new RelaxGame();
});

// 添加页面可见性检测，切出页面时暂停
let relaxGame;
document.addEventListener('DOMContentLoaded', () => {
    relaxGame = new RelaxGame();
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden && relaxGame && relaxGame.isRunning) {
        relaxGame.stop();
    }
});
