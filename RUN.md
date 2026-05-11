# 运行番茄钟应用

## 方法一：使用调试脚本（推荐）
```bash
node debug.js
```

## 方法二：直接运行 Electron
```bash
npx electron working-test.html
```

## 方法三：使用批处理文件
双击 `run.bat` 文件

## 已知问题
- Electron 启动时可能会有一些权限警告，这是正常的
- 首次运行可能需要下载 Electron 二进制文件

## 如果遇到问题
1. 确保已安装 Node.js 和 npm
2. 运行 `npm install` 安装依赖
3. 检查所有文件是否存在

## 功能说明
- 开始/暂停/重置计时器
- 25分钟倒计时
- 时间到达提醒
- 美观的界面设计