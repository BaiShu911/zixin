const { app, Menu, Tray, BrowserWindow } = require('electron');
const path = require('path');

class PomodoroTray {
    constructor(mainWindow) {
        this.mainWindow = mainWindow;
        this.tray = null;
        this.createTray();
    }

    // 创建托盘图标
    createTray() {
        // 托盘图标路径
        const iconPath = path.join(__dirname, '../assets/tray-icon.png');

        // 如果没有图标文件，使用默认的
        if (!this.fileExists(iconPath)) {
            // 在 Electron 中，可以使用 nativeImage 来创建简单的图标
            const { nativeImage } = require('electron');
            const icon = nativeImage.createEmpty();
            // 这里可以使用空的图标，系统会默认使用应用图标
            this.tray = new Tray(icon);
        } else {
            this.tray = new Tray(iconPath);
        }

        // 设置托盘菜单
        this.setTrayMenu();

        // 托盘图标点击事件
        this.tray.on('click', () => {
            if (this.mainWindow) {
                if (this.mainWindow.isVisible()) {
                    this.mainWindow.hide();
                } else {
                    this.mainWindow.show();
                    this.mainWindow.focus();
                }
            }
        });
    }

    // 设置托盘菜单
    setTrayMenu() {
        const contextMenu = Menu.buildFromTemplate([
            {
                label: '显示/隐藏',
                click: () => {
                    if (this.mainWindow) {
                        if (this.mainWindow.isVisible()) {
                            this.mainWindow.hide();
                        } else {
                            this.mainWindow.show();
                            this.mainWindow.focus();
                        }
                    }
                }
            },
            {
                label: '开始',
                click: () => {
                    this.mainWindow.webContents.send('timer-start');
                }
            },
            {
                label: '暂停',
                click: () => {
                    this.mainWindow.webContents.send('timer-pause');
                }
            },
            {
                label: '重置',
                click: () => {
                    this.mainWindow.webContents.send('timer-reset');
                }
            },
            { type: 'separator' },
            {
                label: '设置',
                click: () => {
                    if (this.mainWindow) {
                        this.mainWindow.show();
                        this.mainWindow.focus();
                        this.mainWindow.webContents.send('show-settings');
                    }
                }
            },
            { type: 'separator' },
            {
                label: '退出',
                click: () => {
                    app.quit();
                }
            }
        ]);

        this.tray.setContextMenu(contextMenu);
    }

    // 更新托盘图标状态
    updateStatus(status) {
        // 根据状态更新托盘图标的工具提示
        const statusText = {
            'idle': '番茄钟 - 空闲',
            'working': '番茄钟 - 工作中',
            'break': '番茄钟 - 休息中',
            'paused': '番茄钟 - 已暂停'
        };

        if (this.tray) {
            this.tray.setToolTip(statusText[status] || '番茄钟');
        }
    }

    // 更新托盘菜单中的状态
    updateMenuStatus(status) {
        const statusMenuItems = [
            { label: '工作中', type: 'radio', checked: false },
            { label: '休息中', type: 'radio', checked: false },
            { label: '已暂停', type: 'radio', checked: false }
        ];

        if (status === 'working') {
            statusMenuItems[0].checked = true;
        } else if (status === 'break') {
            statusMenuItems[1].checked = true;
        } else if (status === 'paused') {
            statusMenuItems[2].checked = true;
        }

        const contextMenu = Menu.buildFromTemplate([
            {
                label: '状态',
                submenu: statusMenuItems
            },
            { type: 'separator' },
            {
                label: '显示/隐藏',
                click: () => {
                    if (this.mainWindow) {
                        if (this.mainWindow.isVisible()) {
                            this.mainWindow.hide();
                        } else {
                            this.mainWindow.show();
                            this.mainWindow.focus();
                        }
                    }
                }
            },
            {
                label: '开始',
                click: () => {
                    this.mainWindow.webContents.send('timer-start');
                }
            },
            {
                label: '暂停',
                click: () => {
                    this.mainWindow.webContents.send('timer-pause');
                }
            },
            {
                label: '重置',
                click: () => {
                    this.mainWindow.webContents.send('timer-reset');
                }
            },
            { type: 'separator' },
            {
                label: '设置',
                click: () => {
                    if (this.mainWindow) {
                        this.mainWindow.show();
                        this.mainWindow.focus();
                        this.mainWindow.webContents.send('show-settings');
                    }
                }
            },
            { type: 'separator' },
            {
                label: '退出',
                click: () => {
                    app.quit();
                }
            }
        ]);

        this.tray.setContextMenu(contextMenu);
    }

    // 检查文件是否存在
    fileExists(path) {
        try {
            require('fs').accessSync(path);
            return true;
        } catch (err) {
            return false;
        }
    }

    // 销毁托盘
    destroy() {
        if (this.tray) {
            this.tray.destroy();
            this.tray = null;
        }
    }
}

module.exports = PomodoroTray;