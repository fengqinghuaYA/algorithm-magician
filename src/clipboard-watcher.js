const clipboardy = require('clipboardy');

/**
 * 剪切板监控模块
 */
class ClipboardWatcher {
  constructor(config, aiSolver, contextManager) {
    this.config = config;
    this.aiSolver = aiSolver;
    this.contextManager = contextManager;
    this.lastClipboardContent = '';
    this.isProcessing = false;
    this.timer = null;
  }

  /**
   * 启动剪切板监控
   */
  start() {
    console.log(`📋 剪切板监控已启动\n`);
    
    // 每隔500ms检查一次剪切板
    this.timer = setInterval(async () => {
      await this.checkClipboard();
    }, 500);
  }

  /**
   * 检查剪切板内容
   */
  async checkClipboard() {
    if (this.isProcessing) {
      return;
    }

    try {
      const content = await clipboardy.read();
      
      // 内容未变化，跳过
      if (content === this.lastClipboardContent) {
        return;
      }

      this.lastClipboardContent = content;

      // 判断是否为算法题
      const userConfig = this.config.userConfig;
      if (!userConfig.clipboardMatch || typeof userConfig.clipboardMatch !== 'function') {
        return;
      }

      const isAlgorithmProblem = userConfig.clipboardMatch(content);
      
      if (isAlgorithmProblem) {
        this.isProcessing = true;
        await this.handleAlgorithmProblem(content);
        this.isProcessing = false;
      }
    } catch (error) {
      console.error(`❌ 剪切板读取失败: ${error.message}`);
    }
  }

  /**
   * 处理算法题
   */
  async handleAlgorithmProblem(problemText) {
    try {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`📋 检测到剪切板中的算法题`);
      console.log(`${'='.repeat(60)}`);
      console.log(`\n📚 题目内容:`);
      console.log(`   ${problemText.substring(0, 100)}${problemText.length > 100 ? '...' : ''}`);
      console.log(``);

      // 构建解析结果
      const parseResult = {
        title: '剪切板题目',
        description: problemText,
        headerComment: '',
        code: '',
        mode: 'new'
      };

      // 使用固定的虚拟文件路径作为上下文key
      const virtualFilePath = '__clipboard__';

      // 调用 AI 解题
      const code = await this.aiSolver.solve(virtualFilePath, parseResult);

      // 根据配置决定输出方式
      const outputMode = this.config.getOutputMode();
      
      if (outputMode === 'clipboard' || outputMode === 'all') {
        // 复制到剪切板
        try {
          await clipboardy.write(code);
          console.log(`\n📋 代码已复制到剪切板`);
        } catch (error) {
          console.error(`❌ 复制到剪切板失败: ${error.message}`);
        }
      }

      if (outputMode === 'write' || outputMode === 'all') {
        console.log(`\n⚠️  剪切板模式下不支持写入文件，已跳过写入`);
      }

      console.log(`✨ 剪切板题目处理完成`);
      console.log(`${'='.repeat(60)}\n`);

    } catch (error) {
      console.error(`❌ 处理剪切板题目失败:`, error.message);
    }
  }

  /**
   * 停止剪切板监控
   */
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      console.log('📋 剪切板监控已停止');
    }
  }
}

module.exports = ClipboardWatcher;
