const OpenAI = require("openai");

const tem = `
// const rl = require("readline").createInterface({ input: process.stdin });
// var iter = rl[Symbol.asyncIterator]();
// const readline = async () => (await iter.next()).value;

// void async function () {
//     // Write your code here
//     while(line = await readline()){
//         let tokens = line.split(' ');
//         let a = parseInt(tokens[0]);
//         let b = parseInt(tokens[1]);
//         console.log(a + b);
//     }
// }()
`;

/**
 * AI 解题模块
 */
class AISolver {
  constructor(config, contextManager) {
    this.config = config;
    this.contextManager = contextManager;

    const aiConfig = config.getAIConfig();
    this.openai = new OpenAI({
      baseURL: aiConfig.baseURL,
      apiKey: aiConfig.apiKey,
    });
    this.model = aiConfig.model;
  }

  /**
   * 构建提示词
   * @param {Object} parseResult - 解析结果
   * @returns {string}
   */
  buildPrompt(parseResult) {
    const { title, description, code, mode } = parseResult;
    const language = this.config.getLanguage();

    if (mode === "new") {
      return `
你是一位算法专家。现在有一道算法题需要你解答(你的解答尽可能的降低时间复杂度，才能凸显你的算法能力)。

题目标题：${title ?? "无题目标题"}
题目描述：${description}

请编写 ${language} 代码来解决这道题。要求：
1. 只输出纯净的 ${language} 代码，不要任何解释文字
2. 不要使用 markdown 代码块格式（不要使用 \`\`\`）
3. 必须按照牛客网 ACM 模式处理输入输出，使用 Node.js 的 readline 模块读取输入,可以参考${tem}
4. 代码应该包含完整的输入处理逻辑和输出逻辑
5. 直接输出可以运行的完整代码`;
    } else {
      return `
你是一位算法专家。现在有一道算法题，我已经尝试编写了代码，但可能存在问题。请帮我改进或修复代码(你的解答尽可能的降低时间复杂度，才能凸显你的算法能力)。

题目标题：${title}
题目描述：${description}

我的当前代码：
${code}

请改进或修复这段代码。要求：
1. 只输出纯净的 ${language} 代码，不要任何解释文字
2. 不要使用 markdown 代码块格式（不要使用 \`\`\`）
3. 必须按照牛客网 ACM 模式处理输入输出，使用 Node.js 的 readline 模块读取输入${tem}
4. 代码应该包含完整的输入处理逻辑和输出逻辑
5. 直接输出可以运行的完整代码`;
    }
  }

  /**
   * 调用 AI 解题
   * @param {string} filePath - 文件路径
   * @param {Object} parseResult - 解析结果
   * @returns {Promise<string>} AI 生成的代码
   */
  async solve(filePath, parseResult) {
    try {
      // 构建提示词
      const prompt = this.buildPrompt(parseResult);

      // 添加用户消息到上下文
      this.contextManager.addUserMessage(filePath, prompt);

      // 获取完整对话历史
      const messages = this.contextManager.getContext(filePath);

      console.log(`🤖 正在调用 AI 解题...`);
      console.log(`   题目: ${parseResult.title}`);
      console.log(
        `   模式: ${parseResult.mode === "new" ? "新增作答" : "修改作答"}`,
      );

      // 调用 AI API（流式响应）
      const stream = await this.openai.chat.completions.create({
        model: this.model,
        messages: messages,
        stream: true,
      });

      let fullCode = "";

      // 处理流式响应
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        fullCode += content;
      }

      // 清理 AI 返回的内容
      fullCode = this.cleanAIResponse(fullCode);

      // 添加助手消息到上下文
      this.contextManager.addAssistantMessage(filePath, fullCode);

      console.log(`✅ AI 解题完成，代码长度: ${fullCode.length} 字符`);

      return fullCode;
    } catch (error) {
      console.error(`❌ AI 解题失败:`, error.message);
      throw error;
    }
  }

  /**
   * 清理 AI 返回的内容
   * 移除可能的 markdown 代码块标记
   * @param {string} code - AI 返回的代码
   * @returns {string}
   */
  cleanAIResponse(code) {
    // 移除开头和结尾的 markdown 代码块标记
    let cleaned = code.trim();

    // 移除开头的 ```javascript 或 ```js 或 ```
    cleaned = cleaned.replace(/^```(?:javascript|js)?\s*\n?/i, "");

    // 移除结尾的 ```
    cleaned = cleaned.replace(/\n?```\s*$/i, "");

    return cleaned.trim();
  }
}

module.exports = AISolver;
