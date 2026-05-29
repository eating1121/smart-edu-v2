import fs from 'fs';
import path from 'path';
import prisma from '../db.js';
import {
  summarizeDocument,
  generateCourseOverview,
  countKnowledgePoints,
  getDeepSeekMode,
} from './deepseekService.js';
import { getUploadDir } from './uploadService.js';

export const OVERVIEW_TITLE = '课程知识概览';

function resolveFilePath(fileUrl) {
  if (!fileUrl?.startsWith('/uploads/')) return null;
  const relative = fileUrl.replace(/^\/uploads\//, '');
  return path.join(getUploadDir(), relative);
}

async function extractText(filePath, fileName) {
  const ext = path.extname(fileName).toLowerCase();

  if (ext === '.txt' || ext === '.md') {
    return fs.readFileSync(filePath, 'utf-8');
  }

  if (ext === '.pdf') {
    const pdfParse = (await import('pdf-parse')).default;
    const buffer = fs.readFileSync(filePath);
    const result = await pdfParse(buffer);
    return result.text || '';
  }

  if (ext === '.docx') {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  }

  throw new Error(`不支持的文件格式：${ext}`);
}

async function updateTask(taskId, data) {
  await prisma.task.update({ where: { id: taskId }, data });
}

export function parseOverviewContent(content) {
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    return { overview: content, modules: [] };
  }
}

export async function getCourseKnowledgeOverview(courseId) {
  const item = await prisma.knowledgeBaseItem.findFirst({
    where: { courseId, title: OVERVIEW_TITLE, status: 'COMPLETED' },
    orderBy: { createdAt: 'desc' },
  });
  if (!item) return null;

  const data = parseOverviewContent(item.content);
  return {
    ...data,
    knowledgePointCount: countKnowledgePoints(data),
    updatedAt: item.createdAt,
  };
}

export async function runKnowledgeBuildTask(taskId, courseId) {
  try {
    await updateTask(taskId, { status: 'PROCESSING', progress: 5, message: '正在加载课程信息...' });

    const [course, documents] = await Promise.all([
      prisma.course.findUnique({ where: { id: courseId } }),
      prisma.document.findMany({ where: { courseId }, orderBy: { createdAt: 'asc' } }),
    ]);

    if (!course) throw new Error('课程不存在');
    if (documents.length === 0) throw new Error('该课程暂无文档，请先上传资料');

    const documentSummaries = [];
    const sourceDocuments = [];
    const rawTexts = [];
    const skippedDocs = [];

    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      const filePath = resolveFilePath(doc.fileUrl);
      if (!filePath || !fs.existsSync(filePath)) {
        skippedDocs.push(doc.fileName);
        continue;
      }

      await updateTask(taskId, {
        progress: 10 + Math.floor((i / documents.length) * 40),
        message: `DeepSeek 正在阅读：${doc.fileName}`,
      });

      const text = await extractText(filePath, doc.fileName);
      if (!text.trim()) {
        skippedDocs.push(doc.fileName);
        continue;
      }

      const summary = await summarizeDocument(text, doc.fileName);
      documentSummaries.push(summary);
      rawTexts.push(text);
      sourceDocuments.push(doc.fileName);
    }

    if (documentSummaries.length === 0) {
      const hint = skippedDocs.length > 0 ? `（${skippedDocs.length} 个文档无法读取）` : '';
      throw new Error(`未能从文档中提取有效内容${hint}`);
    }

    await updateTask(taskId, {
      progress: 55,
      message: '正在生成课程整体知识概览...',
    });

    const overviewData = await generateCourseOverview(course.name, documentSummaries, rawTexts);
    const knowledgePointCount = countKnowledgePoints(overviewData);

    const payload = {
      ...overviewData,
      sourceDocuments,
      generatedAt: new Date().toISOString(),
      mode: process.env.DEEPSEEK_MODE || 'mock',
    };

    await prisma.knowledgeBaseItem.deleteMany({ where: { courseId } });
    await prisma.knowledgeBaseItem.create({
      data: {
        courseId,
        title: OVERVIEW_TITLE,
        content: JSON.stringify(payload),
        chunkCount: knowledgePointCount,
        status: 'COMPLETED',
      },
    });

    await updateTask(taskId, {
      status: 'COMPLETED',
      progress: 100,
      message: skippedDocs.length > 0
        ? `知识概览生成完成，共 ${knowledgePointCount} 个知识点（跳过 ${skippedDocs.length} 个无法读取的文档）`
        : `知识概览生成完成，共 ${knowledgePointCount} 个知识点`,
      result: JSON.stringify({
        courseId,
        knowledgePointCount,
        moduleCount: overviewData.modules?.length || 0,
        documentCount: sourceDocuments.length,
      }),
    });
  } catch (err) {
    await updateTask(taskId, {
      status: 'FAILED',
      message: err.message || '知识库构建失败',
    });
  }
}

export async function getKnowledgeBaseStatus(courseId) {
  const [documentCount, overview, latestTask] = await Promise.all([
    prisma.document.count({ where: { courseId } }),
    getCourseKnowledgeOverview(courseId),
    prisma.task.findFirst({
      where: {
        type: 'KNOWLEDGE_BUILD',
        result: { contains: `"courseId":${courseId}` },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const knowledgePointCount = overview?.knowledgePointCount ?? 0;

  let status = 'NOT_BUILT';
  let progress = 0;
  let message = null;
  let taskId = null;
  let lastBuildTime = overview?.updatedAt || null;

  if (latestTask) {
    taskId = latestTask.id;
    message = latestTask.message;
    progress = latestTask.progress || 0;

    if (latestTask.status === 'PENDING' || latestTask.status === 'PROCESSING') {
      status = 'BUILDING';
    } else if (latestTask.status === 'FAILED') {
      status = 'FAILED';
    } else if (latestTask.status === 'COMPLETED' && overview) {
      status = 'COMPLETED';
      progress = 100;
      lastBuildTime = overview.updatedAt || latestTask.updatedAt;
    }
  }

  if (status === 'NOT_BUILT' && overview) {
    status = 'COMPLETED';
    progress = 100;
  }

  return {
    status,
    documentCount,
    chunkCount: knowledgePointCount,
    knowledgePointCount,
    moduleCount: overview?.modules?.length ?? 0,
    progress,
    message,
    taskId,
    lastBuildTime,
    isBuilding: status === 'BUILDING',
    aiMode: getDeepSeekMode(),
  };
}

export async function getDocumentProcessStatus(courseId) {
  const kbStatus = await getKnowledgeBaseStatus(courseId);
  if (kbStatus.isBuilding) return 'PROCESSING';
  if (kbStatus.knowledgePointCount > 0) return 'COMPLETED';
  return 'PENDING';
}

export function searchKnowledgePoints(overview, keyword) {
  if (!overview?.modules) return [];
  const kw = keyword?.trim().toLowerCase();
  const results = [];

  overview.modules.forEach((mod, modIdx) => {
    const moduleMatch = !kw
      || mod.name?.toLowerCase().includes(kw)
      || mod.description?.toLowerCase().includes(kw);

    (mod.knowledgePoints || []).forEach((point, pointIdx) => {
      const pointMatch = !kw || point.toLowerCase().includes(kw);
      if (moduleMatch || pointMatch) {
        results.push({
          id: `${modIdx}-${pointIdx}`,
          moduleName: mod.name,
          moduleDescription: mod.description,
          knowledgePoint: point,
        });
      }
    });
  });

  return results;
}
