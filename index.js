#!/usr/bin/env node

const Config = require('./src/config');
const Parser = require('./src/parser');
const ContextManager = require('./src/context-manager');
const AISolver = require('./src/ai-solver');
const Writer = require('./src/writer');
const Watcher = require('./src/watcher');
const ClipboardWatcher = require('./src/clipboard-watcher');

/**
 * 主程序入口
 */
async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║           🎩 算法魔术师 - Algorithm Magician               ║
║                                                           ║
║           自动解答算法题的智能助手                          ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  try {
    // 1. 加载配置
    const config = new Config();
    config.loadConfigFile().parseArgs();

    console.log(`⚙️  配置信息:`);
    console.log(`   监控路径: ${config.getWatchPath()}`);
    console.log(`   AI 模型: ${config.getAIConfig().model}`);
    console.log(`   解题标识: ${config.getSolveMarker()}`);
    console.log(`   打字机效果: ${config.isTypingEffectEnabled() ? '启用' : '禁用'}`);
    if (config.isTypingEffectEnabled()) {
      console.log(`   打字速度: ${config.getTypingSpeed().min}-${config.getTypingSpeed().max} 字符/秒`);
    }
    const mode = config.getOutputMode();
    const modeText = mode === 'write' ? '修改源文件' : mode === 'clipboard' ? '复制到剪切板' : '修改源文件+复制到剪切板';
    console.log(`   输出模式: ${modeText}`);
    console.log(`   文件监控: ${config.isFileWatchEnabled() ? '启用' : '禁用'}`);
    console.log(`   剪切板监控: ${config.isClipboardEnabled() ? '启用' : '禁用'}\n`);

    // 2. 初始化各个模块
    const parser = new Parser(config.getSolveMarker());
    const contextManager = new ContextManager();
    const aiSolver = new AISolver(config, contextManager);
    const writer = new Writer(config);
    const watcher = new Watcher(config, parser, aiSolver, writer, contextManager);
    const clipboardWatcher = new ClipboardWatcher(config, aiSolver, contextManager);

    // 3. 启动监控
    if (config.isFileWatchEnabled()) {
      watcher.start();
    }
    
    if (config.isClipboardEnabled()) {
      clipboardWatcher.start();
    }
    
    if (!config.isFileWatchEnabled() && !config.isClipboardEnabled()) {
      console.log('⚠️  所有触发模式都已禁用，程序将退出');
      process.exit(0);
    }

    // 4. 优雅退出处理
    let isShuttingDown = false;
    
    const shutdown = async (signal) => {
      if (isShuttingDown) {
        return;
      }
      isShuttingDown = true;

      console.log(`\n\n📡 收到 ${signal} 信号，正在优雅退出...`);
      
      // 停止监控
      if (config.isFileWatchEnabled()) {
        await watcher.stop();
      }
      if (config.isClipboardEnabled()) {
        clipboardWatcher.stop();
      }
      
      console.log(`\n👋 感谢使用算法魔术师！\n`);
      process.exit(0);
    };

    // 监听退出信号
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    // 捕获未处理的异常
    process.on('uncaughtException', (error) => {
      console.error('\n❌ 未捕获的异常:', error);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('\n❌ 未处理的 Promise 拒绝:', reason);
    });

  } catch (error) {
    console.error('\n❌ 启动失败:', error.message);
    console.error('\n💡 提示: 请使用 --watch 参数指定要监控的文件夹路径');
    console.error('   示例: node index.js --watch ./problems\n');
    process.exit(1);
  }
}

// 运行主程序
main();
