/**
 * 算法魔术师配置文件示例
 * 复制此文件为 .magician.config.js 并修改配置
 */
module.exports = {
  // 监控路径（可通过命令行 --watch 参数覆盖）
  watchPath: './examples',

  // 解题标识符（出现在注释前三行时触发 AI 解题）
  solveMarker: '@solve',


  // 输出的变成语言
  language: 'JavaScript',

  // AI 大模型配置
  ai: {
    // API 基础 URL
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    
    // API Key
    apiKey: '38c63ab1-930b-476d-b4dc-4ff3f4a990',
    
    // 模型名称
    model: 'deepseek-v3-2-251201'
  },

  // 打字机效果开关
  typingEffect: false,

  // 打字机速度配置（仅在 typingEffect 为 true 且 outputMode 为 'write' 时生效）
  typingSpeed: {
    min: 5,  // 最小速度（字符/秒）
    max: 10   // 最大速度（字符/秒）
  },

  // AI 输出后的行为
  // 'write' - 以打字机效果修改源文件（适合课堂演示）
  // 'clipboard' - 复制代码到系统剪切板（快速获取结果）
  // 'all' - 同时进行 write 和 clipboard
  outputMode: 'write',

  // 触发模式开关
  triggers: {
    fileWatch: true,      // 文件监控触发
    clipboard: true       // 剪切板监控触发
  },

  // 判断剪切板内容是否为算法题
  // 参数：text - 剪切板中的文本内容
  // 返回：true/false - 是否为算法题
  clipboardMatch: (text) => {
    // 示例：检查是否包含算法题特征关键词
    const keywords = ['输入', '输出', '示例', '算法', '数据结构'];
    const hasKeyword = keywords.some(keyword => text.includes(keyword));
    const hasLength = text.length >= 50;
    return hasKeyword && hasLength;
  }
};
