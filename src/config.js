const { Command } = require('commander');
const fs = require('fs');
const path = require('path');

/**
 * 配置管理模块
 */
class Config {
  constructor() {
    this.userConfig = null;
    this.watchPath = null;
  }

  /**
   * 加载配置文件
   */
  loadConfigFile() {
    const configPath = path.join(process.cwd(), '.magician.config.js');
    
    try {
      if (fs.existsSync(configPath)) {
        this.userConfig = require(configPath);
        console.log(`✅ 已加载配置文件: .magician.config.js`);
      } else {
        console.log(`⚠️  未找到配置文件 .magician.config.js，使用默认配置`);
        this.userConfig = this.getDefaultConfig();
      }
    } catch (error) {
      console.error(`❌ 加载配置文件失败: ${error.message}`);
      console.log(`使用默认配置`);
      this.userConfig = this.getDefaultConfig();
    }
    
    return this;
  }

  /**
   * 获取默认配置
   */
  getDefaultConfig() {
    return {
      watchPath: './examples',
      solveMarker: '// @solve',
      ai: {
        baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
        apiKey: '38c63ab1-930b-476d-b4dc-4ff3f4a994f0',
        model: 'deepseek-v3-2-251201'
      },
      typingEffect: true,
      typingSpeed: {
        min: 5,
        max: 10
      },
      outputMode: 'write',
      triggers: {
        fileWatch: true,
        clipboard: true
      },
      clipboardMatch: (text) => {
        const keywords = ['输入', '输出', '示例', '算法'];
        return keywords.some(keyword => text.includes(keyword)) && text.length >= 50;
      }
    };
  }

  /**
   * 解析命令行参数
   */
  parseArgs() {
    const program = new Command();
    
    program
      .name('algorithm-magician')
      .description('自动解答算法题的工具')
      .version('1.0.2')
      .option('-w, --watch <path>', '要监控的文件夹路径（覆盖配置文件）')
      .parse(process.argv);

    const options = program.opts();
    
    // 命令行参数优先，否则使用配置文件
    this.watchPath = options.watch || this.userConfig.watchPath;
    
    if (!this.watchPath) {
      throw new Error('请通过 --watch 参数或配置文件指定监控路径');
    }
    
    return this;
  }

  /**
   * 获取 AI 配置
   */
  getAIConfig() {
    return this.userConfig.ai;
  }

  /**
   * 获取监控路径
   */
  getWatchPath() {
    return this.watchPath;
  }

  /**
   * 获取解题标识
   */
  getSolveMarker() {
    return this.userConfig.solveMarker;
  }

  /**
   * 获取打字速度配置
   */
  getTypingSpeed() {
    return this.userConfig.typingSpeed;
  }

  /**
   * 获取输出模式
   */
  getOutputMode() {
    return this.userConfig.outputMode || 'write';
  }

  /**
   * 获取随机打字延迟（毫秒）
   */
  getRandomTypingDelay() {
    const speed = this.getTypingSpeed();
    const charsPerSecond = Math.random() * (speed.max - speed.min) + speed.min;
    return 1000 / charsPerSecond;
  }

  /**
   * 获取触发模式配置
   */
  getTriggers() {
    return this.userConfig.triggers || { fileWatch: true, clipboard: true };
  }

  /**
   * 是否启用文件监控
   */
  isFileWatchEnabled() {
    const triggers = this.getTriggers();
    return triggers.fileWatch !== false;
  }

  /**
   * 是否启用剪切板监控
   */
  isClipboardEnabled() {
    const triggers = this.getTriggers();
    return triggers.clipboard !== false;
  }

  /**
   * 是否启用打字机效果
   */
  isTypingEffectEnabled() {
    return this.userConfig.typingEffect !== false;
  }

  /**
   * 获取变成语言
   */
  getLanguage() {
    return this.userConfig.language || 'JavaScript';
  }
}

module.exports = Config;

