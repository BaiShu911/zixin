const { Notification } = require('electron');
const path = require('path');

class PomodoroNotification {
    constructor() {
        this.isNotificationSupported = 'Notification' in global;
    }

    // 显示通知
    show(options = {}) {
        if (!this.isNotificationSupported) {
            this.fallbackNotification(options);
            return;
        }

        const defaultOptions = {
            title: '番茄钟',
            body: '时间到！',
            icon: path.join(__dirname, '../assets/icon.png'),
            silent: false,
            timeout: 5000
        };

        const notificationOptions = { ...defaultOptions, ...options };

        const notification = new Notification(notificationOptions);

        notification.on('click', () => {
            if (options.onClick) {
                options.onClick();
            }
        });

        notification.show();

        // 自动关闭
        setTimeout(() => {
            notification.close();
        }, notificationOptions.timeout);
    }

    // 工作时间结束通知
    workComplete() {
        this.show({
            title: '工作完成！',
            body: '休息时间到了，放松一下吧！',
            type: 'workComplete'
        });
        this.playSound('workComplete');
    }

    // 休息时间结束通知
    breakComplete() {
        this.show({
            title: '休息结束！',
            body: '准备开始新的工作了吗？',
            type: 'breakComplete'
        });
        this.playSound('breakComplete');
    }

    // 任务完成通知
    taskComplete(taskName) {
        this.show({
            title: '任务完成！',
            body: `恭喜你完成了任务：${taskName}`,
            type: 'taskComplete'
        });
        this.playSound('taskComplete');
    }

    // 自定义通知
    custom(title, body) {
        this.show({
            title,
            body,
            type: 'custom'
        });
    }

    // 播放声音
    playSound(type = 'default') {
        const audioContext = new (global.AudioContext || global.webkitAudioContext)();

        const sounds = {
            workComplete: () => {
                // 播放上升音调
                this.playTone(audioContext, 800, 0.2);
                setTimeout(() => this.playTone(audioContext, 1000, 0.2), 200);
            },
            breakComplete: () => {
                // 播放下降音调
                this.playTone(audioContext, 1000, 0.2);
                setTimeout(() => this.playTone(audioContext, 800, 0.2), 200);
            },
            taskComplete: () => {
                // 播放胜利音调
                this.playTone(audioContext, 600, 0.1);
                setTimeout(() => this.playTone(audioContext, 800, 0.1), 100);
                setTimeout(() => this.playTone(audioContext, 1000, 0.2), 200);
            },
            default: () => {
                this.playTone(audioContext, 800, 0.3);
            }
        };

        if (sounds[type]) {
            sounds[type]();
        } else {
            sounds.default();
        }
    }

    // 播放单个音调
    playTone(audioContext, frequency, duration) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    }

    // 回退通知（当系统不支持时）
    fallbackNotification(options = {}) {
        console.log('Notification:', options.title, options.body);

        // 在控制台显示通知
        const message = `[${options.title}] ${options.body}`;
        console.log('%c' + message, 'color: green; font-weight: bold;');

        // 也可以创建一个简单的 DOM 通知
        this.showDOMNotification(options);
    }

    // DOM 通知
    showDOMNotification(options = {}) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #48bb78;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            font-family: Arial, sans-serif;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;

        notification.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px;">${options.title}</div>
            <div>${options.body}</div>
        `;

        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // 3秒后自动移除
        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                document.body.removeChild(notification);
                document.head.removeChild(style);
            }, 300);
        }, 3000);
    }

    // 检查通知权限
    requestPermission() {
        if (!this.isNotificationSupported) {
            return Promise.resolve('granted');
        }

        if (Notification.permission === 'granted') {
            return Promise.resolve('granted');
        } else if (Notification.permission !== 'denied') {
            return Notification.requestPermission();
        }
        return Promise.resolve('denied');
    }

    // 检查权限状态
    getPermissionStatus() {
        if (!this.isNotificationSupported) {
            return 'unsupported';
        }
        return Notification.permission;
    }
}

module.exports = PomodoroNotification;