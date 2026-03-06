import { tool } from "@langchain/core/tools";
import fs from "fs/promises";
import path from "path";
import { spawn } from "child_process";
import { file, z } from "zod";

/**
 * tool 工具集
 * 1. 读文件
 * 2. 写文件
 * 3. 读目录
 * 4. 执行命令
 */

const readFileTool = tool(
  async ({ filepath }) => {
    const content = await fs.readFile(filepath, "utf-8");

    console.log(
      `  [工具调用] read_file("${filePath}") - 成功读取 ${content.length} 字节`,
    );

    return `文件内容：\n ${content}`;
  },
  {
    name: "read-file",
    description: "read-file",
    schema: z.object({ filepath: z.string().describe('要读取的文件路径') })
  }
);

const writeFileTool = tool(
  async ({ filepath, content }) => {
    try {
      const dir = path.dirname(filepath);

    } catch (error) {

    }
  },
  {
    name: "write-file",
    description: "向指定路径写入文件内容，自动创建目录",
    schema: z.object({
      filepath: z.string().describe("文件路径"),
      content: z.string().describe("要写入的文件内容")
    })
  }
);

const readDirTool = tool(
  async () => {

  },
  {
    name: "",
    description: "",

  }
);

const executeCommandTool = tool();

export { readDirTool, writeFileTool, readDirTool, executeCommandTool };
