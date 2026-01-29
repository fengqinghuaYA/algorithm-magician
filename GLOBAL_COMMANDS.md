# 全局命令使用指南

## 快速开始

### 1. 安装全局命令

在项目根目录执行：

```bash
npm link
```

### 2. 使用命令

现在你可以在任何目录使用 `am` 命令了！

## 命令列表

### `am start` - 启动程序

启动算法魔术师，程序会在后台运行。

```bash
# 默认监控 ./examples 文件夹
am start

# 指定监控路径（相对于当前目录）
am start ./my-algorithms
am start /absolute/path/to/folder
```

**特点：**
- ✅ 后台运行，不阻塞终端
- ✅ 自动记录日志
- ✅ 防止重复启动
- ✅ 自动读取当前目录的 `.magician.config.js` 配置文件

**配置文件查找规则：**
- 程序会在**运行命令时的当前目录**查找 `.magician.config.js`
- 如果找不到配置文件，将使用默认配置
- 监控路径也是相对于**运行命令时的当前目录**

**输出示例：**
```
🎩 算法魔术师 - Algorithm Magician

🚀 正在启动...
📁 监控路径: ./examples

✅ 启动成功！
📝 日志文件: /tmp/algorithm-magician.log

💡 使用以下命令管理程序：
   am status  - 查看运行状态
   am kill    - 停止程序
```

### `am status` - 查看运行状态

检查程序是否正在运行，查看进程信息。

```bash
am status
```

**运行中的输出：**
```
✅ 算法魔术师正在运行
   进程 ID: 12345
   日志文件: /tmp/algorithm-magician.log

💡 使用 "am kill" 停止程序
```

**未运行的输出：**
```
❌ 算法魔术师未运行
```

### `am kill` - 停止程序

停止正在运行的算法魔术师。

```bash
am kill
```

**输出示例：**
```
✅ 算法魔术师已停止
```

## 查看日志

程序运行时的所有输出都会记录到日志文件中。

### 方法一：通过 status 命令查看日志位置

```bash
am status
# 会显示日志文件路径，然后使用 tail 命令查看
```

### 方法二：直接查看日志

```bash
# 实时查看日志
tail -f /tmp/algorithm-magician.log

# 查看最后 50 行
tail -n 50 /tmp/algorithm-magician.log

# 查看全部日志
cat /tmp/algorithm-magician.log
```

## 典型工作流程

### 场景 1：在特定项目中使用

```bash
# 1. 进入你的算法题目录
cd ~/Documents/my-algorithms

# 2. 创建配置文件（如果还没有）
cat > .magician.config.js << 'EOF'
module.exports = {
  watchPath: './problems',
  solveMarker: '@solve',
  ai: {
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    apiKey: 'your-api-key',
    model: 'deepseek-v3-2-251201'
  },
  typingEffect: true,
  outputMode: 'all'
};
EOF

# 3. 启动程序（会自动读取当前目录的配置）
am start

# 4. 在 problems 文件夹中创建/编辑算法题文件
# （程序会自动检测并处理）

# 5. 完成后停止程序
am kill
```

### 场景 2：快速使用（不需要配置文件）

```bash
# 1. 启动程序（使用默认配置）
am start

# 2. 在监控的文件夹中创建/编辑算法题文件
# （程序会自动检测并处理）

# 3. 完成后停止程序
am kill
```

### 场景 2：监控特定文件夹

```bash
# 启动并监控特定文件夹
am start ~/Documents/leetcode-problems

# 查看状态
am status

# 完成后停止
am kill
```

### 场景 3：排查问题

```bash
# 查看程序状态
am status

# 查看日志
tail -f /tmp/algorithm-magician.log

# 如果有问题，重启程序
am kill
am start
```

## 常见问题

### Q: 命令找不到（command not found: am）

**解决方案：**

1. 确保已经执行了 `npm link`
2. 重新打开终端窗口
3. 检查 npm 全局 bin 目录是否在 PATH 中：
   ```bash
   npm bin -g
   echo $PATH
   ```

### Q: 程序无法启动

**解决方案：**

1. 检查配置文件：确保 `.magician.config.js` 存在且配置正确
2. 检查依赖：在项目目录执行 `npm install`
3. 查看日志：`tail -f /tmp/algorithm-magician.log`

### Q: 程序启动但不工作

**解决方案：**

1. 确认监控路径正确：`am status`
2. 检查配置文件中的 AI API 配置是否正确
3. 查看日志文件获取详细错误信息

### Q: 如何卸载全局命令

```bash
npm unlink -g algorithm-magician
```

## 高级技巧

### 1. 多个监控实例

由于使用了全局 PID 文件，同一时间只能运行一个实例。如需监控多个文件夹，可以：

- 使用传统方式：`node index.js --watch ./folder1` （在不同终端窗口）
- 或创建包含多个文件夹的父文件夹进行监控

### 2. 开机自启动

创建系统服务或使用 launchd（macOS）/ systemd（Linux）来实现开机自启动。

### 3. 日志管理

日志文件会不断增长，建议定期清理：

```bash
# 清空日志
> /tmp/algorithm-magician.log

# 或删除日志文件
rm /tmp/algorithm-magician.log
```

## 与直接运行的区别

| 特性 | 全局命令 (`am start`) | 直接运行 (`node index.js`) |
|------|---------------------|---------------------------|
| 后台运行 | ✅ 是 | ❌ 否（占用终端） |
| 任意目录使用 | ✅ 是 | ❌ 否（需在项目目录） |
| 状态管理 | ✅ 是 | ❌ 否 |
| 日志记录 | ✅ 自动 | ✅ 终端输出 |
| 进程管理 | ✅ 简单 | ❌ 需手动 Ctrl+C |

## 总结

全局命令提供了更便捷的使用体验：

✅ 随时随地使用 `am` 命令  
✅ 后台运行，不占用终端  
✅ 简单的进程管理  
✅ 自动日志记录  

赶快试试吧！🎉
