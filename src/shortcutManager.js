const { globalShortcut, app, BrowserWindow } = require('electron');
const path = require('path');

class PomodoroShortcutManager {
    constructor(mainWindow) {
        this.mainWindow = mainWindow;
        this.shortcuts = new Map();
        this.initDefaultShortcuts();
    }

    // 初始化默认快捷键
    initDefaultShortcuts() {
        this.addShortcut('CommandOrControl+P', 'toggle-pause', () => {
            this.mainWindow.webContents.send('toggle-pause');
        });

        this.addShortcut('CommandOrControl+R', 'reset-timer', () => {
            this.mainWindow.webContents.send('reset-timer');
        });

        this.addShortcut('CommandOrControl+S', 'show-settings', () => {
            this.mainWindow.webContents.send('show-settings');
        });

        this.addShortcut('CommandOrControl+N', 'new-task', () => {
            this.mainWindow.webContents.send('show-new-task');
        });

        this.addShortcut('F11', 'toggle-fullscreen', () => {
            if (this.mainWindow.isFullScreen()) {
                this.mainWindow.setFullScreen(false);
            } else {
                this.mainWindow.setFullScreen(true);
            }
        });

        this.addShortcut('CommandOrControl+Shift+I', 'dev-tools', () => {
            if (this.mainWindow.webContents.isDevToolsOpened()) {
                this.mainWindow.webContents.closeDevTools();
            } else {
                this.mainWindow.webContents.openDevTools();
            }
        });

        // 全局快捷键（即使应用隐藏也能触发）
        this.addGlobalShortcut('CommandOrControl+Shift+P', 'global-timer', () => {
            // 切换到计时器显示
            if (this.mainWindow.isVisible()) {
                if (this.mainWindow.isFocused()) {
                    this.mainWindow.hide();
                } else {
                    this.mainWindow.show();
                    this.mainWindow.focus();
                }
            } else {
                this.mainWindow.show();
                this.mainWindow.focus();
            }
        });
    }

    // 添加快捷键
    addShortcut(accelerator, id, callback) {
        try {
            const registered = globalShortcut.register(accelerator, callback);
            this.shortcuts.set(id, { accelerator, registered, callback });

            if (!registered) {
                console.error(`Failed to register shortcut: ${accelerator}`);
                return false;
            }

            console.log(`Shortcut registered: ${accelerator} -> ${id}`);
            return true;
        } catch (error) {
            console.error(`Error registering shortcut ${accelerator}:`, error);
            return false;
        }
    }

    // 添加全局快捷键
    addGlobalShortcut(accelerator, id, callback) {
        return this.addShortcut(accelerator, `global-${id}`, callback);
    }

    // 移除快捷键
    removeShortcut(id) {
        const shortcut = this.shortcuts.get(id);
        if (shortcut) {
            try {
                globalShortcut.unregister(shortcut.accelerator);
                this.shortcuts.delete(id);
                console.log(`Shortcut unregistered: ${shortcut.accelerator} -> ${id}`);
                return true;
            } catch (error) {
                console.error(`Error unregistering shortcut ${id}:`, error);
                return false;
            }
        }
        return false;
    }

    // 移除所有快捷键
    removeAllShortcuts() {
        globalShortcut.unregisterAll();
        this.shortcuts.clear();
        console.log('All shortcuts removed');
    }

    // 检查快捷键是否已注册
    isShortcutRegistered(id) {
        const shortcut = this.shortcuts.get(id);
        return shortcut && shortcut.registered;
    }

    // 获取所有快捷键
    getAllShortcuts() {
        return Array.from(this.shortcuts.entries()).map(([id, data]) => ({
            id,
            accelerator: data.accelerator,
            registered: data.registered
        }));
    }

    // 获取特定快捷键
    getShortcut(id) {
        const shortcut = this.shortcuts.get(id);
        return shortcut ? {
            id,
            accelerator: shortcut.accelerator,
            registered: shortcut.registered
        } : null;
    }

    // 更新快捷键
    updateShortcut(id, newAccelerator) {
        // 先移除旧的快捷键
        this.removeShortcut(id);

        // 添加新的快捷键
        const shortcut = this.shortcuts.get(id);
        if (shortcut) {
            return this.addShortcut(newAccelerator, id, shortcut.callback);
        }
        return false;
    }

    // 快捷键冲突检测
    checkForConflicts(accelerator) {
        const conflicts = [];

        this.shortcuts.forEach((data, id) => {
            if (data.accelerator === accelerator) {
                conflicts.push(id);
            }
        });

        return conflicts;
    }

    // 验证快捷键格式
    validateAccelerator(accelerator) {
        // 简单的快捷键格式验证
        const validModifiers = ['Command', 'Control', 'Alt', 'Shift', 'CommandOrControl'];
        const validKeys = [
            '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
            'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
            'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
            'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
            'Backspace', 'Tab', 'Return', 'Enter', 'CapsLock', 'Escape', 'Space',
            'PageUp', 'PageDown', 'End', 'Home', 'Left', 'Up', 'Right', 'Down',
            'Insert', 'Delete', 'ContextMenu', 'NumLock', 'ScrollLock'
        ];

        const parts = accelerator.split('+');

        if (parts.length < 1 || parts.length > 2) {
            return false;
        }

        // 检查修饰键
        for (let i = 0; i < parts.length - 1; i++) {
            if (!validModifiers.includes(parts[i])) {
                return false;
            }
        }

        // 检查主键
        const key = parts[parts.length - 1];
        return validKeys.includes(key);
    }

    // 获取系统默认快捷键
    getDefaultShortcuts() {
        return [
            { id: 'toggle-pause', accelerator: 'CommandOrControl+P', description: '开始/暂停计时器' },
            { id: 'reset-timer', accelerator: 'CommandOrControl+R', description: '重置计时器' },
            { id: 'show-settings', accelerator: 'CommandOrControl+S', description: '显示设置' },
            { id: 'new-task', accelerator: 'CommandOrControl+N', description: '新建任务' },
            { id: 'toggle-fullscreen', accelerator: 'F11', description: '全屏切换' },
            { id: 'dev-tools', accelerator: 'CommandOrControl+Shift+I', description: '开发者工具' },
            { id: 'global-timer', accelerator: 'CommandOrControl+Shift+P', description: '显示/隐藏应用' }
        ];
    }

    // 快捷键配置管理
    getShortcutConfig() {
        const config = {};

        this.shortcuts.forEach((data, id) => {
            config[id] = {
                accelerator: data.accelerator,
                registered: data.registered
            };
        });

        return config;
    }

    // 从配置加载快捷键
    loadFromConfig(config) {
        // 先移除所有快捷键
        this.removeAllShortcuts();

        // 重新注册快捷键
        Object.entries(config).forEach(([id, data]) => {
            if (data.accelerator) {
                this.addShortcut(data.accelerator, id, this.getCallbackForId(id));
            }
        });
    }

    // 根据ID获取回调函数
    getCallbackForId(id) {
        const defaultCallbacks = {
            'toggle-pause': () => this.mainWindow.webContents.send('toggle-pause'),
            'reset-timer': () => this.mainWindow.webContents.send('reset-timer'),
            'show-settings': () => this.mainWindow.webContents.send('show-settings'),
            'new-task': () => this.mainWindow.webContents.send('show-new-task'),
            'toggle-fullscreen': () => {
                if (this.mainWindow.isFullScreen()) {
                    this.mainWindow.setFullScreen(false);
                } else {
                    this.mainWindow.setFullScreen(true);
                }
            },
            'dev-tools': () => {
                if (this.mainWindow.webContents.isDevToolsOpened()) {
                    this.mainWindow.webContents.closeDevTools();
                } else {
                    this.mainWindow.webContents.openDevTools();
                }
            }
        };

        return defaultCallbacks[id] || (() => {});
    }

    // 导出快捷键配置
    exportConfig() {
        return {
            shortcuts: this.getShortcutConfig(),
            exportDate: new Date().toISOString()
        };
    }

    // 应用销毁时的清理
    destroy() {
        this.removeAllShortcuts();
    }
}

module.exports = PomodoroShortcutManager;