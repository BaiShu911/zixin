const { contextBridge, ipcRenderer } = require('electron');

// 向渲染进程暴露 API
contextBridge.exposeInMainWorld('pomodoroAPI', {
    // 通知相关
    getNotificationPermission: () => ipcRenderer.invoke('get-notification-permission'),
    requestNotificationPermission: () => ipcRenderer.invoke('request-notification-permission'),

    // 统计数据相关
    getTodayStats: () => ipcRenderer.invoke('get-today-stats'),
    getWeekStats: () => ipcRenderer.invoke('get-week-stats'),
    getMonthStats: () => ipcRenderer.invoke('get-month-stats'),
    getAchievements: () => ipcRenderer.invoke('get-achievements'),

    // 任务管理相关
    getAllTasks: () => ipcRenderer.invoke('get-all-tasks'),
    createTask: (taskData) => ipcRenderer.invoke('create-task', taskData),
    updateTask: (taskId, updates) => ipcRenderer.invoke('update-task', taskId, updates),
    deleteTask: (taskId) => ipcRenderer.invoke('delete-task', taskId),
    startTask: (taskId) => ipcRenderer.invoke('start-task', taskId),
    completeTask: (taskId) => ipcRenderer.invoke('complete-task', taskId),
    getTaskStats: (taskId) => ipcRenderer.invoke('get-task-stats', taskId),

    // 主题相关
    getCurrentTheme: () => ipcRenderer.invoke('get-current-theme'),
    getAllThemes: () => ipcRenderer.invoke('get-all-themes'),
    setTheme: (themeName) => ipcRenderer.invoke('set-theme', themeName),
    getThemeCSS: () => ipcRenderer.invoke('get-theme-css'),

    // 快捷键相关
    getShortcuts: () => ipcRenderer.invoke('get-shortcuts'),
    registerShortcut: (accelerator, id, callback) => ipcRenderer.invoke('register-shortcut', accelerator, id, callback),

    // 记录番茄钟
    recordPomodoro: (duration, isBreak = false, taskId = null) =>
        ipcRenderer.invoke('record-pomodoro', duration, isBreak, taskId),

    // 监听主进程消息
    on: (channel, callback) => {
        const validChannels = [
            'timer-start', 'timer-pause', 'timer-reset', 'toggle-pause',
            'show-settings', 'show-new-task', 'update-tray-status'
        ];
        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, (event, ...args) => callback(...args));
        }
    },

    // 移除监听器
    removeAllListeners: (channel) => {
        ipcRenderer.removeAllListeners(channel);
    },

    // 发送消息到主进程
    send: (channel, ...args) => {
        const validChannels = [
            'timer-start', 'timer-pause', 'timer-reset', 'toggle-pause',
            'show-settings', 'show-new-task', 'update-tray-status'
        ];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, ...args);
        }
    }
});