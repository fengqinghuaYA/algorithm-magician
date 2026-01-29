# 安装全局命令

## 方法一：本地链接（推荐用于开发）

在项目根目录执行：

```bash
npm link
```

这会创建一个全局符号链接，指向当前项目。这样你就可以在任何地方使用 `am` 命令了。

## 方法二：全局安装

如果你希望永久安装，可以使用：

```bash
npm install -g .
```

## 使用全局命令

安装完成后，你可以在任何地方使用以下命令：

### 启动程序

```bash
# 默认监控 ./examples 文件夹
am start

# 指定监控路径
am start ./my-path
```

程序会在后台运行，不会阻塞当前终端。

**重要说明：**
- 程序会自动读取**当前目录**的 `.magician.config.js` 配置文件
- 监控路径也是相对于**当前目录**的
- 建议在你的算法题目录中创建配置文件，然后在该目录运行 `am start`

### 查看运行状态

```bash
am status
```

这会显示程序是否正在运行，以及进程 ID 和日志文件位置。

### 停止程序

```bash
am kill
```

这会优雅地停止正在运行的算法魔术师。

## 查看日志

程序运行时，所有输出都会记录到日志文件中。你可以使用以下命令查看日志：

```bash
# macOS/Linux
tail -f /tmp/algorithm-magician.log

# 或者使用 am status 查看日志文件路径
```

## 卸载全局命令

### 如果使用 npm link 安装的：

```bash
npm unlink -g algorithm-magician
```

### 如果使用 npm install -g 安装的：

```bash
npm uninstall -g algorithm-magician
```

## 故障排除

### 命令找不到

如果执行 `am` 命令提示找不到，请确保：

1. npm 的全局 bin 目录在你的 PATH 中
2. 重新打开终端，让环境变量生效

查看 npm 全局 bin 目录：

```bash
npm bin -g
```

### 程序无法启动

1. 确保项目依赖已安装：`npm install`
2. 检查配置文件是否正确：`.magician.config.js`
3. 查看日志文件获取详细错误信息
