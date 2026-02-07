# 🎩 算法魔术师 (Algorithm Magician)

一个智能的算法题自动解答工具，帮助你在学生面前"即时"解答算法题，避免解题尴尬。

## ✨ 功能特点

- **自动监控**：实时监控指定文件夹下的 JS 文件变更 & 剪切板内容变更
- **AI 解题**：自定哟AI模型 模型，自动解答算法题
- **智能输出**：以打字机效果输出到指定文件 & 写入剪切板

## 📦 安装

```bash
# 安装依赖
npm install
```

## ⚙️ 配置文件

在需要使用的目录创建 `.magician.config.js` 配置文件：

**注意：**
- 使用全局命令（`am start`）时，程序会读取**运行命令时的当前目录**的配置文件
- 使用传统方式（`node index.js`）时，程序会读取执行命令时的当前目录的配置文件

```javascript
module.exports = {
  watchPath: './examples',
  solveMarker: '@solve',
  ai: {
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    apiKey: 'your-api-key',
    model: 'deepseek-v3-2-251201'
  },
  typingSpeed: { min: 5, max: 10 },
  outputMode: 'write'  // 'write' | 'clipboard' | 'all'
};
```

## 🚀 使用方法

### 方式一：全局命令（推荐）

安装全局命令后，可以在任何地方使用：

```bash
# 安装全局命令
npm link

# 启动程序（默认监控 ./examples）
am start

# 指定监控路径
am start ./problems

# 查看运行状态
am status

# 停止程序
am kill
```

详细安装说明请查看 [INSTALL.md](./INSTALL.md)

### 方式二：直接运行

```bash
# 使用配置文件中的路径
node index.js

# 或通过命令行参数覆盖
node index.js --watch ./problems
```

### 2. 创建算法题文件

在监控文件夹中创建 JS 文件：

```javascript
/**
 * @solve
 * @description 
 * 给定一个整数数组 nums 和一个整数目标值 target，
 * 请你在该数组中找出和为目标值 target 的那两个整数，
 * 并返回它们的数组下标。
 */
```

## 📝 文件格式说明

### 必需元素

1. **解题标识**：`@solve`（必须在前三行注释中）
2. **题目描述**：`@description` 后跟题目详细描述（可多行）

### 示例

```javascript
/**
 * @solve
 * @description 
 * 给你单链表的头节点 head，请你反转链表，并返回反转后的链表。
 * 输入格式：第一行输入链表长度n，第二行输入n个整数。
 * 输出格式：输出反转后的链表。
 */
```

## ⚙️ 高级配置

### 输出模式

- `write` - 以打字机效果写入文件（适合演示）
- `clipboard` - 复制到剪切板（快速获取）
- `all` - 同时写入文件和复制到剪切板

### 自定义标识符

```javascript
solveMarker: '@ai-help'  // 自定义标识
```


**祝你教学愉快！🎓**
