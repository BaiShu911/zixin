const fs = require('fs');
const path = require('path');
const os = require('os');

class PomodoroThemeManager {
    constructor() {
        this.dataDir = path.join(os.homedir(), '.pomodoro-timer');
        this.themeFile = path.join(this.dataDir, 'theme.json');
        this.ensureDataDir();
        this.themes = this.loadThemes();
        this.currentTheme = this.loadCurrentTheme();
    }

    // 确保数据目录存在
    ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    // 加载内置主题
    loadThemes() {
        return {
            light: {
                name: '明亮主题',
                colors: {
                    primary: '#5a67d8',
                    secondary: '#48bb78',
                    accent: '#ed8936',
                    background: '#ffffff',
                    surface: '#f7fafc',
                    text: '#2d3748',
                    textSecondary: '#718096',
                    border: '#e2e8f0',
                    success: '#48bb78',
                    warning: '#ed8936',
                    error: '#e53e3e',
                    info: '#4299e1'
                },
                fonts: {
                    primary: 'Arial, sans-serif',
                    code: 'Consolas, monospace'
                },
                layout: {
                    borderRadius: '8px',
                    shadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }
            },
            dark: {
                name: '暗色主题',
                colors: {
                    primary: '#9f7aea',
                    secondary: '#68d391',
                    accent: '#f6ad55',
                    background: '#1a202c',
                    surface: '#2d3748',
                    text: '#f7fafc',
                    textSecondary: '#a0aec0',
                    border: '#4a5568',
                    success: '#48bb78',
                    warning: '#ed8936',
                    error: '#e53e3e',
                    info: '#4299e1'
                },
                fonts: {
                    primary: 'Arial, sans-serif',
                    code: 'Consolas, monospace'
                },
                layout: {
                    borderRadius: '8px',
                    shadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
                }
            },
            ocean: {
                name: '海洋主题',
                colors: {
                    primary: '#3182ce',
                    secondary: '#38b2ac',
                    accent: '#ed8936',
                    background: '#ebf8ff',
                    surface: '#bee3f8',
                    text: '#2c5282',
                    textSecondary: '#4a5568',
                    border: '#90cdf4',
                    success: '#38b2ac',
                    warning: '#ed8936',
                    error: '#e53e3e',
                    info: '#3182ce'
                },
                fonts: {
                    primary: 'Arial, sans-serif',
                    code: 'Consolas, monospace'
                },
                layout: {
                    borderRadius: '12px',
                    shadow: '0 8px 16px rgba(49, 130, 206, 0.1)'
                }
            },
            forest: {
                name: '森林主题',
                colors: {
                    primary: '#38a169',
                    secondary: '#68d391',
                    accent: '#f6ad55',
                    background: '#f0fff4',
                    surface: '#c6f6d5',
                    text: '#22543d',
                    textSecondary: '#2f855a',
                    border: '#9ae6b4',
                    success: '#48bb78',
                    warning: '#ed8936',
                    error: '#e53e3e',
                    info: '#38a169'
                },
                fonts: {
                    primary: 'Arial, sans-serif',
                    code: 'Consolas, monospace'
                },
                layout: {
                    borderRadius: '10px',
                    shadow: '0 6px 12px rgba(56, 161, 105, 0.1)'
                }
            },
            sunset: {
                name: '日落主题',
                colors: {
                    primary: '#d69e2e',
                    secondary: '#ed8936',
                    accent: '#9f7aea',
                    background: '#fffaf0',
                    surface: '#feebc8',
                    text: '#744210',
                    textSecondary: '#975a16',
                    border: '#fbd38d',
                    success: '#38a169',
                    warning: '#dd6b20',
                    error: '#e53e3e',
                    info: '#d69e2e'
                },
                fonts: {
                    primary: 'Arial, sans-serif',
                    code: 'Consolas, monospace'
                },
                layout: {
                    borderRadius: '8px',
                    shadow: '0 6px 12px rgba(214, 158, 46, 0.2)'
                }
            }
        };
    }

    // 加载当前主题
    loadCurrentTheme() {
        try {
            if (fs.existsSync(this.themeFile)) {
                const data = fs.readFileSync(this.themeFile, 'utf8');
                const themeData = JSON.parse(data);
                if (this.themes[themeData.theme]) {
                    return {
                        name: themeData.theme,
                        ...this.themes[themeData.theme]
                    };
                }
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
        return this.themes.light; // 默认使用明亮主题
    }

    // 保存当前主题
    saveCurrentTheme() {
        try {
            fs.writeFileSync(this.themeFile, JSON.stringify({
                theme: this.currentTheme.name
            }, null, 2));
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    }

    // 获取当前主题
    getCurrentTheme() {
        return this.currentTheme;
    }

    // 设置主题
    setTheme(themeName) {
        if (this.themes[themeName]) {
            this.currentTheme = {
                name: themeName,
                ...this.themes[themeName]
            };
            this.saveCurrentTheme();
            return true;
        }
        return false;
    }

    // 获取所有主题
    getAllThemes() {
        return Object.keys(this.themes).map(key => ({
            id: key,
            name: this.themes[key].name
        }));
    }

    // 创建自定义主题
    createCustomTheme(themeName, themeData) {
        const customTheme = {
            name: themeName,
            colors: themeData.colors || {},
            fonts: themeData.fonts || {},
            layout: themeData.layout || {}
        };

        // 验证主题数据
        if (!customTheme.colors.primary || !customTheme.colors.background) {
            return false;
        }

        this.themes[themeName] = customTheme;
        this.setTheme(themeName);
        return true;
    }

    // 更新自定义主题
    updateCustomTheme(themeName, updates) {
        if (this.themes[themeName] && themeName !== 'light' && themeName !== 'dark') {
            this.themes[themeName] = {
                ...this.themes[themeName],
                ...updates,
                name: themeName
            };
            if (this.currentTheme.name === themeName) {
                this.currentTheme = this.themes[themeName];
                this.saveCurrentTheme();
            }
            return true;
        }
        return false;
    }

    // 删除自定义主题
    deleteCustomTheme(themeName) {
        if (this.themes[themeName] && themeName !== 'light' && themeName !== 'dark') {
            delete this.themes[themeName];
            if (this.currentTheme.name === themeName) {
                this.setTheme('light');
            }
            return true;
        }
        return false;
    }

    // 导出主题
    exportTheme(themeName) {
        if (this.themes[themeName]) {
            return {
                name: themeName,
                data: this.themes[themeName],
                exportDate: new Date().toISOString()
            };
        }
        return null;
    }

    // 导入主题
    importTheme(themeData) {
        try {
            if (themeData && themeData.name && themeData.data) {
                const themeName = themeData.name;
                // 如果主题已存在，添加后缀
                let finalName = themeName;
                let counter = 1;
                while (this.themes[finalName]) {
                    finalName = `${themeName}_${counter}`;
                    counter++;
                }

                this.themes[finalName] = themeData.data;
                this.themes[finalName].name = finalName;
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing theme:', error);
            return false;
        }
    }

    // 生成主题CSS
    generateThemeCSS() {
        const theme = this.currentTheme;
        let css = '';

        // 基础样式
        css += `:root {
            --primary-color: ${theme.colors.primary};
            --secondary-color: ${theme.colors.secondary};
            --accent-color: ${theme.colors.accent};
            --background-color: ${theme.colors.background};
            --surface-color: ${theme.colors.surface};
            --text-color: ${theme.colors.text};
            --text-secondary: ${theme.colors.textSecondary};
            --border-color: ${theme.colors.border};
            --success-color: ${theme.colors.success};
            --warning-color: ${theme.colors.warning};
            --error-color: ${theme.colors.error};
            --info-color: ${theme.colors.info};
            --font-primary: ${theme.fonts.primary};
            --font-code: ${theme.fonts.code};
            --border-radius: ${theme.layout.borderRadius};
            --shadow: ${theme.layout.shadow};
        }`;

        // 应用主题
        css += `
        body {
            background-color: var(--background-color);
            color: var(--text-color);
            font-family: var(--font-primary);
        }

        .container {
            background: var(--surface-color);
            border-radius: var(--border-radius);
            box-shadow: var(--shadow);
        }

        h1 {
            color: var(--primary-color);
        }

        .time {
            color: var(--text-color);
        }

        .status {
            color: var(--text-secondary);
        }

        .btn {
            border-radius: var(--border-radius);
            transition: all 0.3s ease;
        }

        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }

        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }

        .start {
            background: var(--secondary-color);
            color: white;
        }

        .pause {
            background: var(--accent-color);
            color: white;
        }

        .reset {
            background: var(--error-color);
            color: white;
        }

        .settings {
            background: var(--primary-color);
            color: white;
        }

        .save {
            background: var(--success-color);
            color: white;
        }

        .cancel {
            background: var(--text-secondary);
            color: white;
        }

        .settings-panel {
            background: var(--surface-color);
            border-radius: var(--border-radius);
        }

        .setting-item label {
            color: var(--text-secondary);
        }

        .setting-item input[type="number"] {
            background: var(--background-color);
            border: 1px solid var(--border-color);
            color: var(--text-color);
        }

        .stats {
            border-top: 1px solid var(--border-color);
        }

        .stat-label {
            color: var(--text-secondary);
        }

        .stat-value {
            color: var(--primary-color);
        }

        .working .time {
            color: var(--secondary-color);
        }

        .break .time {
            color: var(--primary-color);
        }
        `;

        return css;
    }

    // 获取主题预览
    getThemePreview(themeName) {
        if (this.themes[themeName]) {
            const theme = this.themes[themeName];
            return {
                name: theme.name,
                colors: {
                    primary: theme.colors.primary,
                    secondary: theme.colors.secondary,
                    background: theme.colors.background,
                    text: theme.colors.text
                },
                preview: this.generatePreviewHTML(theme)
            };
        }
        return null;
    }

    // 生成预览HTML
    generatePreviewHTML(theme) {
        return `
        <div style="background: ${theme.colors.background}; padding: 20px; border-radius: ${theme.layout.borderRadius};">
            <div style="color: ${theme.colors.primary}; font-size: 24px; font-weight: bold; margin-bottom: 10px;">${theme.name}</div>
            <div style="color: ${theme.colors.text}; margin-bottom: 15px;">这是一个预览示例</div>
            <div style="display: flex; gap: 10px;">
                <button style="background: ${theme.colors.primary}; color: white; padding: 8px 16px; border-radius: 4px;">按钮</button>
                <button style="background: ${theme.colors.secondary}; color: white; padding: 8px 16px; border-radius: 4px;">次要按钮</button>
            </div>
        </div>
        `;
    }

    // 重置为默认主题
    resetToDefault() {
        return this.setTheme('light');
    }
}

module.exports = PomodoroThemeManager;