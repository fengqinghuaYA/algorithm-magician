const fs = require('fs').promises;
const path = require('path');

/**
 * 打字机效果写入模块
 */
class Writer {
  constructor(config) {
    this.config = config;
    // 记录正在写入的文件
    this.writingFiles = new Map(); // key: filePath, value: { cancel: boolean, mtime: number }
  }

  /**
   * 以打字机效果写入代码
   * @param {string} filePath - 文件路径
   * @param {string} headerComment - 头部注释
   * @param {string} code - 要写入的代码
   * @param {string} solveMarker - 解题标识（用于移除）
   * @returns {Promise<boolean>} 是否成功完成写入
   */
  async writeWithTypingEffect(filePath, headerComment, code, solveMarker = '// @solve') {
    try {
      // 检查是否已经在写入
      if (this.writingFiles.has(filePath)) {
        console.log(`⚠️  文件 ${filePath} 正在写入中，取消当前写入`);
        this.writingFiles.get(filePath).cancel = true;
        // 等待一小段时间确保之前的写入被取消
        await this.sleep(500);
      }

      // 标记正在写入（简化：只使用 cancel 标志）
      this.writingFiles.set(filePath, { cancel: false });

      console.log(`⌨️  开始打字机效果写入: ${path.basename(filePath)}`);
      console.log(`   代码长度: ${code.length} 字符`);

      // 移除头部注释中的解题标识，避免死循环
      const cleanedHeaderComment = this.removeMarkerFromComment(headerComment, solveMarker);

      // 首先写入头部注释（已移除标识）
      let currentContent = cleanedHeaderComment + '\n\n';
      await fs.writeFile(filePath, currentContent, 'utf-8');

      // 逐字符写入代码
      for (let i = 0; i < code.length; i++) {
        // 检查是否被取消
        const writeStatus = this.writingFiles.get(filePath);
        if (!writeStatus || writeStatus.cancel) {
          console.log(`⚠️  写入被中断: ${path.basename(filePath)}`);
          this.writingFiles.delete(filePath);
          return false;
        }

        // 检查文件是否还存在
        try {
          await fs.access(filePath);
        } catch (error) {
          // 文件被删除
          console.log(`⚠️  文件不存在，停止写入: ${path.basename(filePath)}`);
          this.writingFiles.delete(filePath);
          return false;
        }

        // 追加当前字符
        currentContent += code[i];
        await fs.writeFile(filePath, currentContent, 'utf-8');

        // 随机延迟，模拟真实打字
        const delay = this.config.getRandomTypingDelay();
        await this.sleep(delay);
      }

      // 写入完成
      this.writingFiles.delete(filePath);
      console.log(`✅ 打字机效果写入完成: ${path.basename(filePath)}`);
      return true;
    } catch (error) {
      console.error(`❌ 写入失败: ${filePath}`, error.message);
      this.writingFiles.delete(filePath);
      return false;
    }
  }

  /**
   * 检查文件是否正在写入
   * @param {string} filePath - 文件路径
   * @returns {boolean}
   */
  isWriting(filePath) {
    return this.writingFiles.has(filePath);
  }

  /**
   * 取消文件的写入
   * @param {string} filePath - 文件路径
   */
  cancelWriting(filePath) {
    if (this.writingFiles.has(filePath)) {
      this.writingFiles.get(filePath).cancel = true;
    }
  }

  /**
   * 从注释中移除解题标识
   * @param {string} comment - 注释内容
   * @param {string} marker - 要移除的标识
   * @returns {string}
   */
  removeMarkerFromComment(comment, marker) {
    // 按行分割
    const lines = comment.split('\n');
    // 过滤掉包含标识的行
    const filteredLines = lines.filter(line => !line.includes(marker));
    return filteredLines.join('\n');
  }

  /**
   * 直接写入代码（无打字机效果）
   * @param {string} filePath - 文件路径
   * @param {string} headerComment - 头部注释
   * @param {string} code - 要写入的代码
   * @param {string} solveMarker - 解题标识（用于移除）
   * @returns {Promise<boolean>}
   */
  async writeDirectly(filePath, headerComment, code, solveMarker = '// @solve') {
    try {
      // 移除头部注释中的解题标识
      const cleanedHeaderComment = this.removeMarkerFromComment(headerComment, solveMarker);
      
      // 组合内容
      const content = cleanedHeaderComment + '\n\n' + code;
      
      // 直接写入
      await fs.writeFile(filePath, content, 'utf-8');
      
      console.log(`✅ 代码写入完成: ${path.basename(filePath)}`);
      return true;
    } catch (error) {
      console.error(`❌ 写入失败: ${filePath}`, error.message);
      return false;
    }
  }

  /**
   * 延迟函数
   * @param {number} ms - 毫秒数
   * @returns {Promise<void>}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = Writer;
