import dotenv from "dotenv";
import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import {
  HumanMessage,
  SystemMessage,
  ToolMessage,
} from "@langchain/core/messages";
import fs from "node:fs/promises";
import { z } from "zod";

dotenv.config();

const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  modelName: process.env.MODEL_NAME,
  configuration: {
    baseURL: process.env.OPENAI_BASE_URL,
  },
  temperature: 0,
});

const readFileTool = tool(
  async ({ filepathItem }) => {
    const content = await fs.readFile(filepathItem, "utf-8");
    console.log(
      ` [工具调用] ${filepathItem} - read success ${content.length} chars`,
    );

    return `文件内容：${content} \n`;
  },
  {
    name: "read_file",
    description:
      "读取文件内容。当用户要求读取文件、查看代码、分析文件内容时，调用此工具。",
    schema: z.object({
      filepathItem: z.string().describe("要读取的文件路径"),
    }),
  },
);

const tools = [readFileTool];
const modelWithTools = model.bindTools(tools);

const messages = [
  new SystemMessage(`你是一个文件分析助手，可以使用工具读取文件内容，并分析文件内容的主题。
   工作流程： 
   1. 当用户要求读取文件、查看代码、分析文件内容时，调用工具 read_file。
   2. 等待工具返回文件
   3. 根据工具返回的文件内容，分析文件内容的主题，并给出分析结果。
   可用工具： 
   - read_file：读取文件内容。当用户要求读取文件、查看代码、分析文件内容时，调用此工具。
  `),
  new HumanMessage(`请读取 src/file-read.mjs 文件，并分析代码`),
];

// 模型调用
let response = await modelWithTools.invoke(messages);
console.log(response);

messages.push(response);

const toolResults = await Promise.all(
  response.tool_calls.map(async (toolCall) => {
    const tool = tools.find((t) => t.name === toolCall.name);
    if (!tool) {
      return `错误：找不到工具 ${toolCall.name}`;
    }

    console.log("[执行工具调用]： ", toolCall.name, toolCall.args);

    try {
      // 工具调用 - 传入整个 args 对象，确保参数名与工具 schema 匹配
      const result = await tool.invoke(toolCall.args);
      return result;
    } catch (error) {
      return `工具调用 ${toolCall.name} 失败：${error.message}`;
    }
  }),
);
console.log("toolResults: ", toolResults);

response.tool_calls.forEach((toolCall, index) => {
  console.log(toolCall, index);

  // 将工具调用结果添加到消息中，继续与模型对话
  const toolResult = toolResults[index];
  console.log(`[工具调用结果] ${toolCall.name}：`, toolResult);
  messages.push(
    new ToolMessage({
      content: toolResult,
      tool_call_id: toolCall.id,
    }),
  );
});

response = await modelWithTools.invoke(messages);
messages.push(response);
console.log("最后答案");

console.log(response.content);
