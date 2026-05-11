const fs = require('fs');
const path = require('path');
const os = require('os');

class PomodoroStatistics {
    constructor() {
        this.dataDir = path.join(os.homedir(), '.pomodoro-timer');
        this.dataFile = path.join(this.dataDir, 'statistics.json');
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
            if (fs.existsSync(this.dataFile)) {
                const data = fs.readFileSync(this.dataFile, 'utf8');
                this.statistics = JSON.parse(data);
            } else {
                this.statistics = this.getDefaultStatistics();
            }
        } catch (error) {
            console.error('Error loading statistics:', error);
            this.statistics = this.getDefaultStatistics();
        }
    }

    // 保存数据
    saveData() {
        try {
            fs.writeFileSync(this.dataFile, JSON.stringify(this.statistics, null, 2));
        } catch (error) {
            console.error('Error saving statistics:', error);
        }
    }

    // 获取默认统计数据
    getDefaultStatistics() {
        return {
            totalPomodoros: 0,
            totalWorkTime: 0, // 分钟
            totalBreakTime: 0, // 分钟
            dailyStats: {},
            weeklyStats: {},
            monthlyStats: {},
            tasks: {},
            achievements: {
                firstPomodoro: false,
                pomodoro50: false,
                pomodoro100: false,
                pomodoro200: false,
                workDay: false,
                workWeek: false
            },
            lastUpdated: new Date().toISOString()
        };
    }

    // 记录完成的番茄钟
    recordPomodoro(duration, isBreak = false, taskName = null) {
        const now = new Date();
        const dateKey = this.getDateKey(now);
        const weekKey = this.getWeekKey(now);
        const monthKey = this.getMonthKey(now);

        // 更新总计
        this.statistics.totalPomodoros++;
        if (isBreak) {
            this.statistics.totalBreakTime += duration;
        } else {
            this.statistics.totalWorkTime += duration;
        }

        // 更新日统计
        if (!this.statistics.dailyStats[dateKey]) {
            this.statistics.dailyStats[dateKey] = {
                pomodoros: 0,
                workTime: 0,
                breakTime: 0,
                completedTasks: []
            };
        }
        this.statistics.dailyStats[dateKey].pomodoros++;
        if (isBreak) {
            this.statistics.dailyStats[dateKey].breakTime += duration;
        } else {
            this.statistics.dailyStats[dateKey].workTime += duration;
            if (taskName) {
                this.statistics.dailyStats[dateKey].completedTasks.push({
                    task: taskName,
                    time: now.toISOString()
                });
            }
        }

        // 更新周统计
        if (!this.statistics.weeklyStats[weekKey]) {
            this.statistics.weeklyStats[weekKey] = {
                pomodoros: 0,
                workTime: 0,
                breakTime: 0
            };
        }
        this.statistics.weeklyStats[weekKey].pomodoros++;
        if (isBreak) {
            this.statistics.weeklyStats[weekKey].breakTime += duration;
        } else {
            this.statistics.weeklyStats[weekKey].workTime += duration;
        }

        // 更新月统计
        if (!this.statistics.monthlyStats[monthKey]) {
            this.statistics.monthlyStats[monthKey] = {
                pomodoros: 0,
                workTime: 0,
                breakTime: 0
            };
        }
        this.statistics.monthlyStats[monthKey].pomodoros++;
        if (isBreak) {
            this.statistics.monthlyStats[monthKey].breakTime += duration;
        } else {
            this.statistics.monthlyStats[monthKey].workTime += duration;
        }

        // 记录任务
        if (taskName && !isBreak) {
            if (!this.statistics.tasks[taskName]) {
                this.statistics.tasks[taskName] = {
                    totalPomodoros: 0,
                    totalWorkTime: 0,
                    completedDates: []
                };
            }
            this.statistics.tasks[taskName].totalPomodoros++;
            this.statistics.tasks[taskName].totalWorkTime += duration;
            if (!this.statistics.tasks[taskName].completedDates.includes(dateKey)) {
                this.statistics.tasks[taskName].completedDates.push(dateKey);
            }
        }

        // 检查成就
        this.checkAchievements();

        this.statistics.lastUpdated = now.toISOString();
        this.saveData();
    }

    // 获取日期键
    getDateKey(date) {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    // 获取周键
    getWeekKey(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const firstDayOfYear = new Date(year, 0, 1);
        const pastDaysOfYear = (d - firstDayOfYear) / 86400000;
        const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        return `${year}-W${String(weekNumber).padStart(2, '0')}`;
    }

    // 获取月键
    getMonthKey(date) {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    // 检查成就
    checkAchievements() {
        const achievements = this.statistics.achievements;

        if (!achievements.firstPomodoro && this.statistics.totalPomodoros >= 1) {
            achievements.firstPomodoro = true;
        }

        if (!achievements.pomodoro50 && this.statistics.totalPomodoros >= 50) {
            achievements.pomodoro50 = true;
        }

        if (!achievements.pomodoro100 && this.statistics.totalPomodoros >= 100) {
            achievements.pomodoro100 = true;
        }

        if (!achievements.pomodoro200 && this.statistics.totalPomodoros >= 200) {
            achievements.pomodoro200 = true;
        }

        // 检查一天完成10个番茄钟
        const today = this.getDateKey(new Date());
        if (!achievements.workDay && this.statistics.dailyStats[today] && this.statistics.dailyStats[today].pomodoros >= 10) {
            achievements.workDay = true;
        }

        // 检查一周完成50个番茄钟
        const currentWeek = this.getWeekKey(new Date());
        if (!achievements.workWeek && this.statistics.weeklyStats[currentWeek] && this.statistics.weeklyStats[currentWeek].pomodoros >= 50) {
            achievements.workWeek = true;
        }
    }

    // 获取今日统计
    getTodayStats() {
        const today = this.getDateKey(new Date());
        return this.statistics.dailyStats[today] || {
            pomodoros: 0,
            workTime: 0,
            breakTime: 0,
            completedTasks: []
        };
    }

    // 获取本周统计
    getWeekStats() {
        const currentWeek = this.getWeekKey(new Date());
        return this.statistics.weeklyStats[currentWeek] || {
            pomodoros: 0,
            workTime: 0,
            breakTime: 0
        };
    }

    // 获取本月统计
    getMonthStats() {
        const currentMonth = this.getMonthKey(new Date());
        return this.statistics.monthlyStats[currentMonth] || {
            pomodoros: 0,
            workTime: 0,
            breakTime: 0
        };
    }

    // 获取任务统计
    getTaskStats(taskName) {
        return this.statistics.tasks[taskName] || {
            totalPomodoros: 0,
            totalWorkTime: 0,
            completedDates: []
        };
    }

    // 获取所有任务
    getAllTasks() {
        return Object.keys(this.statistics.tasks);
    }

    // 获取成就列表
    getAchievements() {
        return this.statistics.achievements;
    }

    // 导出统计数据
    exportData() {
        return {
            statistics: this.statistics,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
    }

    // 导入统计数据
    importData(data) {
        try {
            if (data && data.statistics) {
                this.statistics = data.statistics;
                this.saveData();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // 清除统计数据
    clearData() {
        this.statistics = this.getDefaultStatistics();
        this.saveData();
    }
}

module.exports = PomodoroStatistics;