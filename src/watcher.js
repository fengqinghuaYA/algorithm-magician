const chokidar = require('chokidar');
const path = require('path');

/**
 * 文件监控模块
 */
class Watcher {
  constructor(config, parser, aiSolver, writer, contextManager) {
    this.config = config;
    this.parser = parser;
    this.aiSolver = aiSolver;
    this.writer = writer;
    this.contextManager = contextManager;
    
    // 正在处理的文件（用于并发控制）
    this.processingFiles = new Map(); // key: filePath, value: boolean
    
    // 文件变更防抖定时器
    this.debounceTimers = new Map(); // key: filePath, value: timer
    
    // 监控器实例
    this.watcher = null;
  }

  /**
   * 启动文件监控
   */
  start() {
    const watchPath = this.config.getWatchPath();
    
    console.log(`\n🔍 开始监控文件夹: ${watchPath}`);
    console.log(`📝 监控文件类型: *.js`);
    console.log(`🎯 解题标识: ${this.config.getSolveMarker()}\n`);
    
    // 创建监控器
    this.watcher = chokidar.watch(`${watchPath}/**/*.js`, {
      persistent: true,
      ignoreInitial: false, // 不忽略初始文件
      awaitWriteFinish: {
        stabilityThreshold: 2000, // 文件稳定 2000ms 后才触发事件（避免打字机写入时频繁触发）
        pollInterval: 200
      }
    });

    // 监听文件添加事件
    this.watcher.on('add', (filePath) => {
      this.handleFileChange(filePath, 'add');
    });

    // 监听文件修改事件
    this.watcher.on('change', (filePath) => {
      this.handleFileChange(filePath, 'change');
    });

    // 监听文件删除事件
    this.watcher.on('unlink', (filePath) => {
      this.handleFileDelete(filePath);
    });

    // 监听错误
    this.watcher.on('error', (error) => {
      console.error('❌ 监控器错误:', error);
    });

    console.log('✅ 文件监控已启动，等待文件变更...\n');
  }

  /**
   * 处理文件变更
   * @param {string} filePath - 文件路径
   * @param {string} eventType - 事件类型
   */
  handleFileChange(filePath, eventType) {
    // 如果文件正在写入，直接忽略（避免打字机写入时触发）
    if (this.writer.isWriting(filePath)) {
      return;
    }

    // 如果文件正在处理，直接忽略
    if (this.processingFiles.get(filePath)) {
      return;
    }

    // 防抖处理
    if (this.debounceTimers.has(filePath)) {
      clearTimeout(this.debounceTimers.get(filePath));
    }

    const timer = setTimeout(() => {
      this.processFile(filePath, eventType);
      this.debounceTimers.delete(filePath);
    }, 500);

    this.debounceTimers.set(filePath, timer);
  }

  /**
   * 处理文件删除
   * @param {string} filePath - 文件路径
   */
  handleFileDelete(filePath) {
    console.log(`🗑️  文件已删除: ${path.basename(filePath)}`);
    
    // 清理上下文
    this.contextManager.clearContext(filePath);
    
    // 取消正在进行的写入
    if (this.writer.isWriting(filePath)) {
      this.writer.cancelWriting(filePath);
    }
    
    // 清理处理状态
    this.processingFiles.delete(filePath);
  }

  /**
   * 处理文件
   * @param {string} filePath - 文件路径
   * @param {string} eventType - 事件类型
   */
  async processFile(filePath, eventType) {
    try {
      // 二次检查（防止竞态条件）
      if (this.processingFiles.get(filePath) || this.writer.isWriting(filePath)) {
        return;
      }

      // 解析文件
      const parseResult = await this.parser.parseFile(filePath);
      
      // 如果解析失败或没有解题标识，静默忽略
      if (!parseResult) {
        return;
      }

      // 标记为正在处理
      this.processingFiles.set(filePath, true);

      console.log(`\n${'='.repeat(60)}`);
      console.log(`📄 检测到文件${eventType === 'add' ? '新增' : '修改'}: ${path.basename(filePath)}`);
      console.log(`${'='.repeat(60)}`);
      console.log(`\n📚 题目详情:`);
      console.log(`   标题: ${parseResult.title}`);
      console.log(`   描述: ${parseResult.description}`);
      console.log(`   模式: ${parseResult.mode === 'new' ? '新增作答' : '修改作答'}`);
      console.log(``);

      // 调用 AI 解题
      const code = await this.aiSolver.solve(filePath, parseResult);

      // 根据配置决定输出方式
      const outputMode = this.config.getOutputMode();
      
      if (outputMode === 'clipboard') {
        // 仅复制到剪切板
        try {
          const clipboardy = require('clipboardy');
          await clipboardy.write(code);
          console.log(`\n📋 代码已复制到剪切板`);
          console.log(`✨ 文件处理完成: ${path.basename(filePath)}`);
        } catch (error) {
          console.error(`❌ 复制到剪切板失败: ${error.message}`);
        }
      } else if (outputMode === 'all') {
        // 同时写入文件和复制到剪切板
        // 先复制到剪切板
        try {
          const clipboardy = require('clipboardy');
          await clipboardy.write(code);
          console.log(`\n📋 代码已复制到剪切板`);
        } catch (error) {
          console.error(`❌ 复制到剪切板失败: ${error.message}`);
        }
        
        // 再写入文件
        let success;
        if (this.config.isTypingEffectEnabled()) {
          // 打字机效果写入
          success = await this.writer.writeWithTypingEffect(
            filePath,
            parseResult.headerComment,
            code,
            this.config.getSolveMarker()
          );
        } else {
          // 直接写入
          success = await this.writer.writeDirectly(
            filePath,
            parseResult.headerComment,
            code,
            this.config.getSolveMarker()
          );
        }

        if (success) {
          console.log(`\n✨ 文件处理完成: ${path.basename(filePath)}`);
        } else {
          console.log(`\n⚠️  文件处理被中断: ${path.basename(filePath)}`);
        }
      } else {
        // 仅写入文件
        let success;
        if (this.config.isTypingEffectEnabled()) {
          // 打字机效果写入
          success = await this.writer.writeWithTypingEffect(
            filePath,
            parseResult.headerComment,
            code,
            this.config.getSolveMarker()
          );
        } else {
          // 直接写入
          success = await this.writer.writeDirectly(
            filePath,
            parseResult.headerComment,
            code,
            this.config.getSolveMarker()
          );
        }

        if (success) {
          console.log(`\n✨ 文件处理完成: ${path.basename(filePath)}`);
        } else {
          console.log(`\n⚠️  文件处理被中断: ${path.basename(filePath)}`);
        }
      }

      console.log(`${'='.repeat(60)}\n`);

    } catch (error) {
      console.error(`❌ 处理文件失败: ${path.basename(filePath)}`, error.message);
    } finally {
      // 释放处理锁（等待一段时间后再释放，避免立即重复触发）
      setTimeout(() => {
        this.processingFiles.set(filePath, false);
      }, 1000);
    }
  }

  /**
   * 停止文件监控
   */
  async stop() {
    if (this.watcher) {
      await this.watcher.close();
      console.log('\n👋 文件监控已停止');
    }
  }
}

module.exports = Watcher;
