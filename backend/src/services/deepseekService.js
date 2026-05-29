import prisma from '../db.js';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const DEEPSEEK_MODE = process.env.DEEPSEEK_MODE || 'mock';
const DEEPSEEK_BASE_URL = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
const DEFAULT_MODEL = 'deepseek-chat';
const MAX_INPUT_CHARS = 12000;

const DOC_SUMMARY_PROMPT = `你是一位课程分析专家。请仔细阅读以下课程资料，提炼该文档涵盖的核心知识内容。

文档名称：{fileName}

资料内容：
{content}

请输出 300 字以内的摘要，并列出该文档涉及的主要章节/主题（每条一行，以 "- " 开头）。`;

const OVERVIEW_PROMPT = `你是一位资深课程教学设计专家。请根据以下课程全部资料的阅读摘要，生成该课程的整体知识概览，帮助教师和学生清楚了解这门课包含哪些知识点。

课程名称：{courseName}

各文档阅读摘要：
{documentSummaries}

请严格按以下 JSON 格式输出（只输出 JSON，不要有其他文字）：
{
  "overview": "200字以内的课程整体介绍，说明这门课学什么、解决什么问题",
  "modules": [
    {
      "name": "知识模块名称（如：第一章 绪论）",
      "description": "该模块的简要说明（50字以内）",
      "knowledgePoints": ["具体知识点1", "具体知识点2", "具体知识点3"]
    }
  ]
}

要求：
1. modules 应覆盖课程全部核心内容，通常 4-12 个模块
2. 每个模块包含 3-10 个具体、清晰的知识点
3. 知识点必须是课程教学内容（概念、原理、方法、技能），不要包含出版社、作者、ISBN、印刷、发行、地址等元数据
4. 知识点表述适合教师教学和学生学习参考
5. 合并去重，形成完整的课程知识体系
6. 使用中文`;

function isLiveMode() {
  return DEEPSEEK_MODE === 'live' && Boolean(DEEPSEEK_API_KEY);
}

const NOISE_KEYWORDS = new Set([
  '出版社', '印刷', '发行', '经销', '主编', '副主编', '编著', '出版', '有限公司',
  '有限责任公司', '印务', '新华书店', '科学出版社', '高等教育出版社', '机械工业出版社',
  '版权所有', '侵权必究', '邮政编码', '邮编', '定价', '印张', '字数', '开本',
  '版次', '印次', '印刷厂', '北京市', '上海市', '广州市', '深圳市', '三河市',
  '各地', '经销店', '新华书店经销', '科学出版社发行',
]);

const METADATA_LINE_RE = /ISBN|CIP|版权|印刷|发行|经销|邮编|邮政编码|定价|印张|字数|开本|版次|印次|http|www\.|\.com|\.cn|电话|传真|邮箱|@|京证|图字|印数|次印刷|月第/i;

function cleanEducationalText(text) {
  const normalized = (text || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  let startIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^第[一二三四五六七八九十百千零\d]+章/.test(line)) {
      startIdx = i;
      break;
    }
  }

  if (startIdx === 0) {
    for (let i = 0; i < Math.min(lines.length, 80); i++) {
      const line = lines[i].trim();
      if (line.length > 30 && METADATA_LINE_RE.test(line)) {
        startIdx = i + 1;
      }
    }
  }

  return lines
    .slice(startIdx)
    .filter((line) => {
      const t = line.trim();
      if (!t || t.length < 2) return false;
      if (METADATA_LINE_RE.test(t)) return false;
      if (/^\d{5,}$/.test(t)) return false;
      return true;
    })
    .join('\n');
}

function isEducationalTerm(word) {
  if (!word || word.length < 2) return false;
  if (NOISE_KEYWORDS.has(word)) return false;
  if (/^\d+$/.test(word)) return false;
  if (/^https?/i.test(word)) return false;
  if (/\.(com|cn|org|net|edu)$/i.test(word)) return false;
  if (/^[A-Za-z]{1,4}$/.test(word)) return false;
  if (/(路|街|号|区|市|省)\d*$/.test(word)) return false;
  if (/印刷|出版|发行|经销|主编|编著|有限公司|印务/.test(word)) return false;
  return true;
}

function extractEducationalKeywords(text, limit = 12) {
  const terms = text.match(
    /[\u4e00-\u9fa5]{2,10}(?:原理|结构|系统|方法|算法|概念|理论|模型|技术|设计|分析|存储|处理|运算|指令|数据|程序|网络|协议|层次|功能|组成|实现|控制|管理|机制|流程|架构|接口|总线|寄存器|存储器|处理器|计算机|逻辑|电路|编码|译码|寻址|中断|流水线|并行|串行|同步|异步|浮点|定点|汇编|语言|操作系统|硬件|软件|性能|吞吐|延迟|带宽|缓存|虚拟|分页|分段|文件|进程|线程|内存|磁盘|输入|输出|设备|控制器|总线|时钟|周期|频率|字长|位数|进制|补码|原码|反码|溢出|逻辑门|触发器|时序|组合|微程序|微指令|硬布线|冯诺依曼|哈佛|RISC|CISC|GPU|CPU|ALU|CU|PC|IR|MAR|MDR)?/g,
  ) || [];
  return [...new Set(terms)].filter(isEducationalTerm).slice(0, limit);
}

function extractSectionPoints(sectionText) {
  const points = [];
  const seen = new Set();

  const addPoint = (raw) => {
    const normalized = raw.replace(/\s+/g, ' ').trim();
    if (normalized.length < 3 || normalized.length > 80) return;
    if (METADATA_LINE_RE.test(normalized)) return;
    const body = normalized.replace(/^[\d.]+[\s.、]*/, '').replace(/^[（(]?[一二三四五六七八九十\d]+[)）][\s.、]*/, '');
    if (!isEducationalTerm(body) && body.length < 4) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    points.push(normalized);
  };

  let sm;
  const sectionRe = /(?:^|\n)\s*(\d+(?:\.\d+)+)[\s.、]+([^\n\r]{3,50})/g;
  while ((sm = sectionRe.exec(sectionText)) !== null) {
    addPoint(`${sm[1]} ${sm[2].trim()}`);
  }

  const cnNumRe = /(?:^|\n)\s*[（(]?[一二三四五六七八九十\d]+[)）][\s.、]+([^\n\r]{4,60})/g;
  while ((sm = cnNumRe.exec(sectionText)) !== null) {
    addPoint(sm[1].trim());
  }

  if (points.length < 3) {
    extractEducationalKeywords(sectionText, 8).forEach(addPoint);
  }

  return points.slice(0, 10);
}

function extractChapterModules(text) {
  const cleaned = cleanEducationalText(text);
  const modules = [];
  const chapterRe = /第[一二三四五六七八九十百千零\d]+章[ \t]*[^\n\r]{2,50}/g;
  const chapters = [];
  let match;

  while ((match = chapterRe.exec(cleaned)) !== null) {
    chapters.push({ title: match[0].trim(), index: match.index });
  }

  if (chapters.length === 0) return [];

  for (let i = 0; i < chapters.length; i++) {
    const start = chapters[i].index;
    const end = i + 1 < chapters.length ? chapters[i + 1].index : cleaned.length;
    const section = cleaned.slice(start, end);
    const title = chapters[i].title.replace(/\s+/g, ' ').trim();
    const knowledgePoints = extractSectionPoints(section);
    if (knowledgePoints.length === 0) continue;

    const shortName = title.replace(/^第[^章]*章\s*/, '') || title;
    modules.push({
      name: title,
      description: `介绍${shortName}的核心概念与要点`,
      knowledgePoints,
    });
  }

  return modules.slice(0, 12);
}

function dedupeModules(modules) {
  const seen = new Set();
  return modules.filter((mod) => {
    const key = mod.name;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function splitText(text, maxChars = MAX_INPUT_CHARS) {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (normalized.length <= maxChars) return [normalized];

  const parts = [];
  let start = 0;
  while (start < normalized.length) {
    let end = Math.min(start + maxChars, normalized.length);
    if (end < normalized.length) {
      const breakAt = normalized.lastIndexOf('\n', end);
      if (breakAt > start + maxChars * 0.5) end = breakAt;
    }
    parts.push(normalized.slice(start, end).trim());
    start = end;
  }
  return parts.filter(Boolean);
}

async function callDeepSeek(prompt, maxTokens = 4096) {
  const response = await fetch(`${DEEPSEEK_BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: '你是专业的教育课程分析助手，请用中文输出。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`DeepSeek API 调用失败 (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('DeepSeek API 返回内容为空');
  }
  return content;
}

function parseJsonFromResponse(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('无法解析 DeepSeek 返回的 JSON');
  return JSON.parse(jsonMatch[0]);
}

function mockDocumentSummary(text, fileName) {
  const cleaned = cleanEducationalText(text);
  const modules = extractChapterModules(text);
  const snippet = cleaned.replace(/\s+/g, ' ').trim().slice(0, 200);
  const topics = modules.length > 0
    ? modules.flatMap((m) => [m.name, ...m.knowledgePoints.slice(0, 2)])
    : extractEducationalKeywords(cleaned, 8);

  return `【${fileName}】\n${snippet}${cleaned.length > 200 ? '...' : ''}\n\n主要章节/主题：\n${topics.map((k) => `- ${k}`).join('\n')}`;
}

function mockCourseOverview(courseName, documentSummaries, rawTexts = []) {
  let modules = [];
  for (const text of rawTexts) {
    modules = modules.concat(extractChapterModules(text));
  }
  modules = dedupeModules(modules);

  if (modules.length === 0) {
    const combined = rawTexts.join('\n') || documentSummaries.join('\n');
    const cleaned = cleanEducationalText(combined);
    const keywords = extractEducationalKeywords(cleaned, 15);

    if (keywords.length > 0) {
      const chunkSize = Math.max(3, Math.ceil(keywords.length / 4));
      for (let i = 0; i < keywords.length; i += chunkSize) {
        const points = keywords.slice(i, i + chunkSize);
        modules.push({
          name: `知识模块 ${Math.floor(i / chunkSize) + 1}`,
          description: `涵盖 ${points[0]} 等相关内容`,
          knowledgePoints: points,
        });
      }
    }
  }

  const topicNames = modules
    .map((m) => m.name.replace(/^第[^章]*章\s*/, ''))
    .filter(Boolean)
    .slice(0, 4);

  return {
    overview: topicNames.length > 0
      ? `《${courseName}》系统讲解${topicNames.join('、')}等内容，帮助学习者建立完整的课程知识体系。`
      : `《${courseName}》课程知识概览。请上传包含章节结构的教材资料，或配置 DeepSeek API 以获取更精准的知识点提取。`,
    modules: modules.length > 0 ? modules : [{
      name: '课程核心内容',
      description: '未能从资料中识别章节结构，请重新构建或启用 AI 分析',
      knowledgePoints: ['请上传教材正文 PDF', '或配置 DEEPSEEK_API_KEY 启用智能分析'],
    }],
  };
}

export async function summarizeDocument(text, fileName) {
  if (!text?.trim()) {
    return `【${fileName}】文档内容为空`;
  }

  if (!isLiveMode()) {
    return mockDocumentSummary(text, fileName);
  }

  const parts = splitText(text);
  if (parts.length === 1) {
    const prompt = DOC_SUMMARY_PROMPT
      .replace('{fileName}', fileName)
      .replace('{content}', parts[0].slice(0, MAX_INPUT_CHARS));
    return callDeepSeek(prompt, 1024);
  }

  const sectionSummaries = [];
  for (let i = 0; i < parts.length; i++) {
    const prompt = DOC_SUMMARY_PROMPT
      .replace('{fileName}', `${fileName}（第 ${i + 1}/${parts.length} 部分）`)
      .replace('{content}', parts[i]);
    sectionSummaries.push(await callDeepSeek(prompt, 1024));
  }

  const mergePrompt = `请将以下同一文档各部分的摘要合并为一份完整的文档知识摘要（400字以内，保留主要主题列表）：\n\n${sectionSummaries.map((s, i) => `--- 第${i + 1}部分 ---\n${s}`).join('\n\n')}`;
  return callDeepSeek(mergePrompt, 1536);
}

export async function generateCourseOverview(courseName, documentSummaries, rawTexts = []) {
  const combined = documentSummaries
    .map((s, i) => `### 文档 ${i + 1}\n${s}`)
    .join('\n\n');

  if (!isLiveMode()) {
    return mockCourseOverview(courseName, documentSummaries, rawTexts);
  }

  const prompt = OVERVIEW_PROMPT
    .replace('{courseName}', courseName)
    .replace('{documentSummaries}', combined.slice(0, MAX_INPUT_CHARS * 2));

  const raw = await callDeepSeek(prompt, 4096);
  const parsed = parseJsonFromResponse(raw);

  if (!parsed.overview || !Array.isArray(parsed.modules)) {
    throw new Error('DeepSeek 返回的知识概览格式不正确');
  }

  return parsed;
}

export function countKnowledgePoints(overviewData) {
  if (!overviewData?.modules) return 0;
  return overviewData.modules.reduce(
    (sum, m) => sum + (Array.isArray(m.knowledgePoints) ? m.knowledgePoints.length : 0),
    0,
  );
}

export function getDeepSeekMode() {
  return isLiveMode() ? 'live' : 'mock';
}
