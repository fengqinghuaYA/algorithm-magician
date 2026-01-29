# 快速开始指南 ⚡

## 方式一：全局命令（最推荐）⭐

先安装全局命令：

```bash
npm link
```

然后就可以在任何地方使用：

```bash
# 启动程序（后台运行）
am start

# 指定监控路径
am start ./your-problems-folder

# 查看运行状态
am status

# 停止程序
am kill
```

详细说明请查看 [GLOBAL_COMMANDS.md](./GLOBAL_COMMANDS.md)

## 方式二：使用启动脚本

```bash
# 使用默认路径（监控 examples 文件夹）
./start.sh

# 或指定自定义路径
./start.sh ./your-problems-folder
```

## 方式三：使用 npm 脚本

```bash
# 启动（默认监控 examples 文件夹）
npm start

# 或
npm run dev
```

## 方式四：直接使用 node 命令

```bash
# 监控指定文件夹
node index.js --watch ./examples

# 监控自定义路径
node index.js --watch /path/to/your/problems
```

## 🎯 快速测试

### 1. 启动工具

```bash
npm start
```

你会看到：

```
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║           🎩 算法魔术师 - Algorithm Magician               ║
║                                                           ║
║           自动解答算法题的智能助手                          ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

⚙️  配置信息:
   监控路径: ./examples
   AI 模型: deepseek-v3
   解题标识: // @solve
   打字速度: 10-30 字符/秒

🔍 开始监控文件夹: ./examples
📝 监控文件类型: *.js
🎯 解题标识: // @solve

✅ 文件监控已启动，等待文件变更...
```

### 2. 工具会自动处理 examples 文件夹中的题目

- 检测到 `two-sum.js`、`reverse-string.js`、`fibonacci.js`
- 自动开始 AI 解题
- 以打字机效果写入代码

### 3. 创建新题目

在监控的文件夹中创建新文件，例如 `my-problem.js`：

```javascript
/**
 * // @solve
 * @title 你的题目标题
 * @description 你的题目详细描述。输入输出格式等信息。
 */

```

保存后，AI 会自动：
1. 读取题目信息
2. 生成解题代码
3. 以打字机效果写入文件
4. **自动移除 `// @solve` 标识**（避免重复触发）

### 4. 观察效果

打开文件，你会看到代码逐字符出现，就像有人在打字一样！

## 📝 文件格式模板

```javascript
/**
 * @solve
 * @description 
 * 题目描述内容，可以多行。
 * 包含输入输出格式说明。
 */
```

### 必需元素：
- ✅ `@solve` - 触发 AI 解题的标识
- ✅ `@description` - 题目描述（可多行）

## ⚙️ 配置说明

修改 `.magician.config.js`：

```javascript
module.exports = {
  watchPath: './problems',
  solveMarker: '@ai',
  ai: {
    baseURL: 'your-api-base-url',
    apiKey: 'your-api-key',
    model: 'your-model'
  },
  typingSpeed: { min: 20, max: 50 },
  outputMode: 'all'  // 'write' | 'clipboard' | 'all'
};
```

## 🛑 停止工具

按 `Ctrl+C` 或 `Cmd+C`，工具会优雅退出。

## 💡 使用技巧

### 1. 在学生面前演示
- 打开文件
- 添加题目信息和 `// @solve` 标识
- 保存文件
- 让学生看到代码"自动"出现

### 2. 多轮优化
- AI 完成后，`// @solve` 标识会被自动移除（这是正常的！）
- 如果对生成的代码不满意，**重新添加 `// @solve` 标识**
- 可以修改代码或添加注释说明问题
- 再次保存，AI 会基于对话历史继续优化

⚠️ **重要**：标识被移除是为了避免死循环，这是正常行为！想再次优化时，手动重新添加标识即可。

### 3. 批量处理
- 创建多个题目文件
- 工具会按顺序处理每个文件
- 并发控制确保稳定运行

## ⚠️ 注意事项

1. **网络连接**：需要稳定的网络访问火山引擎 API
2. **API 额度**：确保 API Key 有足够的调用额度
3. **耐心等待**：打字机效果需要时间，不要急于手动编辑
4. **避免冲突**：打字机写入时不要手动编辑文件

## 🐛 常见问题

### Q: 没有任何反应？
A: 检查文件是否包含必需的三个元素：`// @solve`、`@title`、`@description`

### Q: 打字机效果被中断？
A: 可能是因为：
- 打字过程中手动编辑了文件
- 文件被外部程序修改
- 网络连接中断

### Q: API 调用失败？
A: 检查：
- 网络连接
- API Key 是否有效
- API 调用额度

## 📚 更多信息

- 详细使用说明：`USAGE_GUIDE.md`
- 测试验证清单：`test-setup.md`
- 项目总结：`PROJECT_SUMMARY.md`
- 完整文档：`README.md`

---

**准备好施展魔法了吗？🎩✨**

```bash
npm start
```
