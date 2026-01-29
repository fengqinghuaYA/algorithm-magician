/**
 * 对话上下文管理模块
 * 为每个文件维护独立的对话历史
 */
class ContextManager {
  constructor() {
    // 使用 Map 存储每个文件的对话历史
    // key: filePath, value: messages array
    this.contexts = new Map();
  }

  /**
   * 获取文件的对话上下文
   * @param {string} filePath - 文件路径
   * @returns {Array} 消息历史数组
   */
  getContext(filePath) {
    if (!this.contexts.has(filePath)) {
      this.contexts.set(filePath, []);
    }
    return this.contexts.get(filePath);
  }

  /**
   * 添加用户消息到上下文
   * @param {string} filePath - 文件路径
   * @param {string} content - 消息内容
   */
  addUserMessage(filePath, content) {
    const context = this.getContext(filePath);
    context.push({
      role: 'user',
      content: content
    });
  }

  /**
   * 添加助手消息到上下文
   * @param {string} filePath - 文件路径
   * @param {string} content - 消息内容
   */
  addAssistantMessage(filePath, content) {
    const context = this.getContext(filePath);
    context.push({
      role: 'assistant',
      content: content
    });
  }

  /**
   * 清除文件的对话上下文
   * @param {string} filePath - 文件路径
   */
  clearContext(filePath) {
    this.contexts.delete(filePath);
  }

  /**
   * 获取所有对话上下文的文件路径列表
   * @returns {Array<string>}
   */
  getAllFilePaths() {
    return Array.from(this.contexts.keys());
  }

  /**
   * 获取对话上下文数量
   * @returns {number}
   */
  getContextCount() {
    return this.contexts.size;
  }

  /**
   * 检查文件是否有对话上下文
   * @param {string} filePath - 文件路径
   * @returns {boolean}
   */
  hasContext(filePath) {
    return this.contexts.has(filePath) && this.contexts.get(filePath).length > 0;
  }
}

module.exports = ContextManager;
