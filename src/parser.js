const fs = require('fs').promises;

/**
 * JS 文件解析模块
 */
class Parser {
  constructor(solveMarker) {
    this.solveMarker = solveMarker;
  }

  /**
   * 解析 JS 文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<Object|null>} 解析结果
   */
  async parseFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      
      // 检查是否包含解题标识
      if (!this.hasSolveMarker(content)) {
        return null;
      }

      // 提取题目信息
      const title = this.extractTitle(content);
      const description = this.extractDescription(content);

      if (!description) {
        console.warn(`⚠️  文件 ${filePath} 缺少 @description 标记`);
        return null;
      }

      // 分离头部注释和代码
      const { headerComment, code } = this.separateHeaderAndCode(content);

      // 判断作答模式
      const mode = this.determineMode(code);

      return {
        title,
        description,
        headerComment,
        code,
        mode,
        fullContent: content
      };
    } catch (error) {
      console.error(`❌ 解析文件失败: ${filePath}`, error.message);
      return null;
    }
  }

  /**
   * 检查是否包含解题标识
   * @param {string} content - 文件内容
   * @returns {boolean}
   */
  hasSolveMarker(content) {
    const lines = content.split('\n');
    // 在前三行中查找标识
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      if (lines[i].includes(this.solveMarker)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 提取题目标题
   * @param {string} content - 文件内容
   * @returns {string|null}
   */
  extractTitle(content) {
    // 匹配 @title 开始到换行或下一个 @ 标识符之间的内容
    const match = content.match(/@title\s+([\s\S]*?)(?=\n\s*\*\s*@|\n|$)/);
    if (match) {
      return match[1].trim();
    }
    return null;
  }

  /**
   * 提取题目描述
   * @param {string} content - 文件内容
   * @returns {string|null}
   */
  extractDescription(content) {
    // 匹配 @description 开始到注释结束或下一个 @ 标识符之间的所有内容
    const match = content.match(/@description\s*\n?([\s\S]*?)(?=\*\/|$)/);
    if (match) {
      // 清理描述文本：移除行首的 * 和多余空格，合并多行
      const lines = match[1].split('\n').map(line => {
        return line.replace(/^\s*\*\s?/, '').trim();
      }).filter(line => line.length > 0);
      return lines.join(' ');
    }
    return null;
  }

  /**
   * 分离头部注释和代码
   * @param {string} content - 文件内容
   * @returns {Object}
   */
  separateHeaderAndCode(content) {
    // 匹配多行注释块
    const commentMatch = content.match(/^\/\*\*[\s\S]*?\*\//);
    
    if (commentMatch) {
      const headerComment = commentMatch[0];
      const code = content.substring(headerComment.length).trim();
      return { headerComment, code };
    }

    // 如果没有多行注释，尝试匹配单行注释
    const lines = content.split('\n');
    let commentEndIndex = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const trimmedLine = lines[i].trim();
      if (trimmedLine.startsWith('//') || trimmedLine === '') {
        commentEndIndex = i + 1;
      } else {
        break;
      }
    }

    const headerComment = lines.slice(0, commentEndIndex).join('\n');
    const code = lines.slice(commentEndIndex).join('\n').trim();
    
    return { headerComment, code };
  }

  /**
   * 判断作答模式
   * @param {string} code - 代码部分
   * @returns {string} 'new' 或 'modify'
   */
  determineMode(code) {
    // 如果代码为空或只有注释，则为新增模式
    if (!code) {
      return 'new';
    }

    // 移除所有注释和空白字符
    const codeWithoutComments = code
      .replace(/\/\*[\s\S]*?\*\//g, '') // 移除多行注释
      .replace(/\/\/.*/g, '') // 移除单行注释
      .trim();

    // 如果去除注释后没有实际代码，则为新增模式
    if (!codeWithoutComments || codeWithoutComments.length < 10) {
      return 'new';
    }

    return 'modify';
  }
}

module.exports = Parser;
