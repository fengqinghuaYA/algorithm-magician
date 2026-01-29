# 使用示例

本文档演示如何在实际项目中使用全局命令。

## 示例 1：在算法练习项目中使用

假设你有一个算法练习项目，目录结构如下：

```
~/leetcode/
├── problems/           # 算法题文件夹
│   ├── two-sum.js
│   └── reverse-list.js
└── solutions/          # 已完成的解答
```

### 步骤 1：创建配置文件

在项目根目录（`~/leetcode/`）创建配置文件：

```bash
cd ~/leetcode
```

创建 `.magician.config.js`：

```javascript
module.exports = {
  // 监控 problems 文件夹
  watchPath: './problems',
  
  // 使用 @solve 作为标识符
  solveMarker: '@solve',
  
  // AI 配置
  ai: {
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    apiKey: 'your-api-key-here',
    model: 'deepseek-v3-2-251201'
  },
  
  // 启用打字机效果
  typingEffect: true,
  typingSpeed: { min: 10, max: 20 },
  
  // 输出到文件和剪切板
  outputMode: 'all'
};
```

### 步骤 2：启动程序

```bash
# 在项目根目录启动
cd ~/leetcode
am start

# 或者指定监控路径（会覆盖配置文件中的 watchPath）
am start ./problems
```

### 步骤 3：创建算法题

在 `problems` 文件夹中创建题目文件：

```javascript
// problems/new-problem.js

/**
 * @solve
 * @description 
 * 给定一个整数数组 nums 和一个整数目标值 target，
 * 请你在该数组中找出和为目标值 target 的那两个整数，
 * 并返回它们的数组下标。
 */
```

保存后，程序会自动检测并开始解题！

### 步骤 4：查看状态

```bash
am status
```

输出：
```
✅ 算法魔术师正在运行
   进程 ID: 12345
   工作目录: /Users/yourname/leetcode
   监控路径: ./problems
   启动时间: 2026-01-29 10:30:00
   日志文件: /tmp/algorithm-magician.log

💡 使用 "am kill" 停止程序
```

### 步骤 5：查看日志

```bash
# 实时查看日志
tail -f /tmp/algorithm-magician.log

# 查看最后 20 行
tail -n 20 /tmp/algorithm-magician.log
```

### 步骤 6：停止程序

```bash
am kill
```

## 示例 2：在多个项目中使用

如果你有多个算法练习项目，每个项目可以有自己的配置：

```
~/algorithms/
├── leetcode/
│   ├── .magician.config.js  # LeetCode 配置
│   └── problems/
├── nowcoder/
│   ├── .magician.config.js  # 牛客网配置
│   └── problems/
└── company-oj/
    ├── .magician.config.js  # 公司 OJ 配置
    └── problems/
```

每次使用时，只需进入对应目录：

```bash
# 使用 LeetCode 配置
cd ~/algorithms/leetcode
am start

# 完成后停止
am kill

# 切换到牛客网配置
cd ~/algorithms/nowcoder
am start
```

## 示例 3：不使用配置文件

如果你只是临时使用，可以不创建配置文件：

```bash
# 启动（使用默认配置）
am start ./my-problems

# 程序会使用默认的 AI 配置和设置
# 你可以随时通过 am status 查看状态
```

**注意：** 默认配置中的 API Key 可能无法使用，建议创建配置文件并设置你自己的 API Key。

## 示例 4：在演示/教学场景中使用

适合在学生面前演示：

### 准备阶段（私下进行）

```bash
# 1. 进入演示目录
cd ~/demo-algorithms

# 2. 创建配置（禁用打字机效果，快速生成）
cat > .magician.config.js << 'EOF'
module.exports = {
  watchPath: './demo',
  solveMarker: '@solve',
  ai: { /* 你的配置 */ },
  typingEffect: false,  // 先禁用打字机
  outputMode: 'clipboard'  // 只复制到剪切板
};
EOF

# 3. 启动程序
am start
```

### 演示阶段（学生在场）

```bash
# 1. 修改配置，启用打字机效果
# 编辑 .magician.config.js，设置：
#   typingEffect: true
#   outputMode: 'write'

# 2. 重启程序
am kill
am start

# 3. 创建题目文件，添加 @solve 标识
# 程序会慢慢"打出"代码，看起来很酷！
```

## 示例 5：剪切板监控模式

如果你想通过复制题目来触发解题：

```javascript
// .magician.config.js
module.exports = {
  triggers: {
    fileWatch: false,    // 禁用文件监控
    clipboard: true      // 只启用剪切板监控
  },
  clipboardMatch: (text) => {
    // 自定义判断逻辑
    return text.includes('输入') && text.includes('输出');
  },
  outputMode: 'clipboard',
  // ... 其他配置
};
```

使用：
```bash
am start

# 然后只需复制题目描述
# AI 会自动解题并复制到剪切板
# 你再粘贴到编辑器即可
```

## 常见问题

### Q: 配置文件放在哪里？

A: 放在你运行 `am start` 命令时所在的目录。程序会自动读取当前目录的 `.magician.config.js`。

### Q: 监控路径是相对于哪里的？

A: 相对于运行 `am start` 命令时所在的目录（也就是配置文件所在的目录）。

### Q: 可以同时运行多个实例吗？

A: 目前不支持。如需监控多个目录，可以：
- 在配置文件中设置父目录
- 或使用传统方式在不同终端窗口运行

### Q: 如何更新配置？

A: 修改配置文件后，需要重启程序：
```bash
am kill
am start
```

## 总结

使用全局命令 `am` 的优势：

✅ 随时随地使用，不受目录限制  
✅ 后台运行，不占用终端  
✅ 每个项目独立配置  
✅ 简单的进程管理  
✅ 自动日志记录  

试试看吧！🎉
