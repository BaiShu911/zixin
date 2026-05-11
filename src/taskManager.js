const fs = require('fs');
const path = require('path');
const os = require('os');

class PomodoroTaskManager {
    constructor() {
        this.dataDir = path.join(os.homedir(), '.pomodoro-timer');
        this.taskFile = path.join(this.dataDir, 'tasks.json');
        this.ensureDataDir();
        this.loadData();
    }

    // 确保数据目录存在
    ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    // 加载数据
    loadData() {
        try {
            if (fs.existsSync(this.taskFile)) {
                const data = fs.readFileSync(this.taskFile, 'utf8');
                this.tasks = JSON.parse(data);
            } else {
                this.tasks = {};
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.tasks = {};
        }
    }

    // 保存数据
    saveData() {
        try {
            fs.writeFileSync(this.taskFile, JSON.stringify(this.tasks, null, 2));
        } catch (error) {
            console.error('Error saving tasks:', error);
        }
    }

    // 创建新任务
    createTask(taskData) {
        const taskId = this.generateId();
        const task = {
            id: taskId,
            name: taskData.name || '未命名任务',
            description: taskData.description || '',
            priority: taskData.priority || 'medium',
            category: taskData.category || 'general',
            estimatedPomodoros: taskData.estimatedPomodoros || 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: 'pending', // pending, in_progress, completed, cancelled
            completedPomodoros: 0,
            tags: taskData.tags || [],
            dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString() : null,
            notes: taskData.notes || []
        };

        this.tasks[taskId] = task;
        this.saveData();
        return task;
    }

    // 更新任务
    updateTask(taskId, updates) {
        if (!this.tasks[taskId]) {
            return null;
        }

        this.tasks[taskId] = {
            ...this.tasks[taskId],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this.saveData();
        return this.tasks[taskId];
    }

    // 删除任务
    deleteTask(taskId) {
        if (this.tasks[taskId]) {
            const task = this.tasks[taskId];
            delete this.tasks[taskId];
            this.saveData();
            return task;
        }
        return null;
    }

    // 获取任务
    getTask(taskId) {
        return this.tasks[taskId] || null;
    }

    // 获取所有任务
    getAllTasks() {
        return Object.values(this.tasks);
    }

    // 获取任务列表（按状态）
    getTasksByStatus(status) {
        return Object.values(this.tasks).filter(task => task.status === status);
    }

    // 获取任务列表（按优先级）
    getTasksByPriority(priority) {
        return Object.values(this.tasks).filter(task => task.priority === priority);
    }

    // 获取任务列表（按分类）
    getTasksByCategory(category) {
        return Object.values(this.tasks).filter(task => task.category === category);
    }

    // 获取任务列表（按标签）
    getTasksByTag(tag) {
        return Object.values(this.tasks).filter(task => task.tags.includes(tag));
    }

    // 搜索任务
    searchTasks(query) {
        const lowerQuery = query.toLowerCase();
        return Object.values(this.tasks).filter(task =>
            task.name.toLowerCase().includes(lowerQuery) ||
            task.description.toLowerCase().includes(lowerQuery) ||
            task.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    }

    // 开始任务
    startTask(taskId) {
        const task = this.getTask(taskId);
        if (task && task.status === 'pending') {
            return this.updateTask(taskId, {
                status: 'in_progress',
                startedAt: new Date().toISOString()
            });
        }
        return null;
    }

    // 完成任务
    completeTask(taskId) {
        const task = this.getTask(taskId);
        if (task && (task.status === 'in_progress' || task.status === 'pending')) {
            return this.updateTask(taskId, {
                status: 'completed',
                completedAt: new Date().toISOString()
            });
        }
        return null;
    }

    // 暂停任务
    pauseTask(taskId) {
        const task = this.getTask(taskId);
        if (task && task.status === 'in_progress') {
            return this.updateTask(taskId, {
                status: 'pending'
            });
        }
        return null;
    }

    // 取消任务
    cancelTask(taskId) {
        const task = this.getTask(taskId);
        if (task && task.status !== 'completed') {
            return this.updateTask(taskId, {
                status: 'cancelled',
                cancelledAt: new Date().toISOString()
            });
        }
        return null;
    }

    // 记录完成的番茄钟到任务
    recordPomodoroForTask(taskId) {
        const task = this.getTask(taskId);
        if (task) {
            const updatedPomodoros = task.completedPomodoros + 1;
            const isCompleted = updatedPomodoros >= task.estimatedPomodoros;

            this.updateTask(taskId, {
                completedPomodoros: updatedPomodoros,
                status: isCompleted ? 'completed' : task.status
            });

            return {
                task: task,
                completedPomodoros: updatedPomodoros,
                isCompleted: isCompleted
            };
        }
        return null;
    }

    // 添加标签到任务
    addTagToTask(taskId, tag) {
        const task = this.getTask(taskId);
        if (task && !task.tags.includes(tag)) {
            this.updateTask(taskId, {
                tags: [...task.tags, tag]
            });
            return true;
        }
        return false;
    }

    // 从任务移除标签
    removeTagFromTask(taskId, tag) {
        const task = this.getTask(taskId);
        if (task && task.tags.includes(tag)) {
            this.updateTask(taskId, {
                tags: task.tags.filter(t => t !== tag)
            });
            return true;
        }
        return false;
    }

    // 添加任务备注
    addNoteToTask(taskId, note) {
        const task = this.getTask(taskId);
        if (task) {
            this.updateTask(taskId, {
                notes: [...task.notes, {
                    content: note,
                    createdAt: new Date().toISOString()
                }]
            });
            return true;
        }
        return false;
    }

    // 获取任务进度
    getTaskProgress(taskId) {
        const task = this.getTask(taskId);
        if (task) {
            return {
                completed: task.completedPomodoros,
                estimated: task.estimatedPomodoros,
                percentage: task.estimatedPomodoros > 0
                    ? Math.round((task.completedPomodoros / task.estimatedPomodoros) * 100)
                    : 0
            };
        }
        return null;
    }

    // 获取任务统计
    getTaskStatistics() {
        const stats = {
            total: 0,
            pending: 0,
            inProgress: 0,
            completed: 0,
            cancelled: 0,
            byPriority: {
                high: 0,
                medium: 0,
                low: 0
            },
            byCategory: {},
            totalEstimatedPomodoros: 0,
            totalCompletedPomodoros: 0
        };

        Object.values(this.tasks).forEach(task => {
            stats.total++;
            stats[task.status]++;
            stats.byPriority[task.priority]++;

            if (!stats.byCategory[task.category]) {
                stats.byCategory[task.category] = 0;
            }
            stats.byCategory[task.category]++;

            stats.totalEstimatedPomodoros += task.estimatedPomodoros;
            stats.totalCompletedPomodoros += task.completedPomodoros;
        });

        return stats;
    }

    // 获取即将到期的任务
    getUpcomingTasks(days = 7) {
        const now = new Date();
        const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

        return Object.values(this.tasks).filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate <= futureDate && dueDate >= now && task.status !== 'completed';
        });
    }

    // 获取今天的任务
    getTodaysTasks() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return Object.values(this.tasks).filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate < tomorrow;
        });
    }

    // 生成唯一ID
    generateId() {
        return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // 导出任务数据
    exportData() {
        return {
            tasks: this.tasks,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
    }

    // 导入任务数据
    importData(data) {
        try {
            if (data && data.tasks) {
                this.tasks = data.tasks;
                this.saveData();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing tasks:', error);
            return false;
        }
    }

    // 清除所有任务
    clearAllTasks() {
        this.tasks = {};
        this.saveData();
    }
}

module.exports = PomodoroTaskManager;