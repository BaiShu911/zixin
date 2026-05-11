// 移除 Electron 依赖，使用纯 JavaScript

let timer = null;
let secondsRemaining = 25 * 60; // 默认25分钟
let isWorking = true;
let isRunning = false;
let pomodorosCompleted = 0;
let completedToday = 0;

// DOM 元素
const timeDisplay = document.getElementById('time');
const statusDisplay = document.getElementById('status');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const saveSettingsBtn = document.getElementById('saveSettings');
const cancelSettingsBtn = document.getElementById('cancelSettings');
const completedTodayDisplay = document.getElementById('completedToday');

// 设置输入
const workMinutesInput = document.getElementById('workMinutes');
const shortBreakMinutesInput = document.getElementById('shortBreakMinutes');
const longBreakMinutesInput = document.getElementById('longBreakMinutes');
const pomodorosBeforeLongBreakInput = document.getElementById('pomodorosBeforeLongBreak');

// 格式化时间显示
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// 更新显示
function updateDisplay() {
    timeDisplay.textContent = formatTime(secondsRemaining);
    statusDisplay.textContent = isWorking ? '工作时间' : '休息时间';
    document.body.className = isWorking ? 'working' : 'break';

    if (isRunning) {
        document.querySelector('.timer-display').classList.add('active');
    } else {
        document.querySelector('.timer-display').classList.remove('active');
    }
}

// 开始计时
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;

        timer = setInterval(() => {
            secondsRemaining--;
            updateDisplay();

            if (secondsRemaining <= 0) {
                completePomodoro();
            }
        }, 1000);
    }
}

// 暂停计时
function pauseTimer() {
    if (isRunning) {
        isRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        clearInterval(timer);
        document.querySelector('.timer-display').classList.remove('active');
    }
}

// 重置计时器
function resetTimer() {
    pauseTimer();
    loadSettings();
    updateDisplay();
}

// 完成一个番茄钟
function completePomodoro() {
    pauseTimer();

    if (isWorking) {
        pomodorosCompleted++;
        completedToday++;
        localStorage.setItem('completedToday', completedToday);
        localStorage.setItem('pomodorosCompleted', pomodorosCompleted);

        // 检查是否需要长休息
        const pomodorosBeforeLongBreak = parseInt(pomodorosBeforeLongBreakInput.value);
        if (pomodorosCompleted % pomodorosBeforeLongBreak === 0) {
            // 长休息
            secondsRemaining = parseInt(longBreakMinutesInput.value) * 60;
            statusDisplay.textContent = '完成！长休息时间';
        } else {
            // 短休息
            secondsRemaining = parseInt(shortBreakMinutesInput.value) * 60;
            statusDisplay.textContent = '完成！短休息时间';
        }
        isWorking = false;

        // 播放通知
        playNotification();
    } else {
        // 休息结束，开始下一个番茄钟
        secondsRemaining = parseInt(workMinutesInput.value) * 60;
        isWorking = true;
        statusDisplay.textContent = '休息结束，开始新的番茄钟！';
        playNotification();
    }

    updateDisplay();
}

// 播放通知声音
function playNotification() {
    // 创建简单的提示音
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// 加载设置
function loadSettings() {
    const savedSettings = localStorage.getItem('pomodoroSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        workMinutesInput.value = settings.workMinutes || 25;
        shortBreakMinutesInput.value = settings.shortBreakMinutes || 5;
        longBreakMinutesInput.value = settings.longBreakMinutes || 15;
        pomodorosBeforeLongBreakInput.value = settings.pomodorosBeforeLongBreak || 4;
    }

    secondsRemaining = parseInt(workMinutesInput.value) * 60;

    // 加载今日完成数量
    const savedCompletedToday = localStorage.getItem('completedToday');
    if (savedCompletedToday) {
        completedToday = parseInt(savedCompletedToday);
        completedTodayDisplay.textContent = completedToday;
    }

    // 加载总完成数量
    const savedPomodoros = localStorage.getItem('pomodorosCompleted');
    if (savedPomodoros) {
        pomodorosCompleted = parseInt(savedPomodoros);
    }
}

// 保存设置
function saveSettings() {
    const settings = {
        workMinutes: parseInt(workMinutesInput.value),
        shortBreakMinutes: parseInt(shortBreakMinutesInput.value),
        longBreakMinutes: parseInt(longBreakMinutesInput.value),
        pomodorosBeforeLongBreak: parseInt(pomodorosBeforeLongBreakInput.value)
    };

    localStorage.setItem('pomodoroSettings', JSON.stringify(settings));

    // 如果没有在运行，重置计时器
    if (!isRunning) {
        secondsRemaining = settings.workMinutes * 60;
        updateDisplay();
    }

    // 显示保存成功提示
    const originalText = saveSettingsBtn.textContent;
    saveSettingsBtn.textContent = '已保存';
    setTimeout(() => {
        saveSettingsBtn.textContent = originalText;
    }, 1000);

    hideSettings();
}

// 显示设置面板
function showSettings() {
    settingsPanel.classList.remove('hidden');
}

// 隐藏设置面板
function hideSettings() {
    settingsPanel.classList.add('hidden');
}

// 事件监听器
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
settingsBtn.addEventListener('click', showSettings);
saveSettingsBtn.addEventListener('click', saveSettings);
cancelSettingsBtn.addEventListener('click', hideSettings);

// 初始化
loadSettings();
updateDisplay();

// 每天重置计数器
function checkDailyReset() {
    const lastResetDate = localStorage.getItem('lastResetDate');
    const today = new Date().toDateString();

    if (lastResetDate !== today) {
        completedToday = 0;
        localStorage.setItem('completedToday', completedToday);
        localStorage.setItem('lastResetDate', today);
        completedTodayDisplay.textContent = completedToday;
    }
}

// 检查是否需要重置
checkDailyReset();

// 每分钟检查一次是否需要重置
setInterval(checkDailyReset, 60000);