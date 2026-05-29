import fs from 'fs';
import path from 'path';
import multer from 'multer';
import prisma from '../db.js';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.txt', '.md']);
const DEFAULT_MAX_MB = Number(process.env.MAX_UPLOAD_SIZE_MB) || 200;

export function getUploadDir() {
  return path.resolve(UPLOAD_DIR);
}

export async function getMaxUploadBytes() {
  try {
    const config = await prisma.sysConfig.findUnique({ where: { key: 'max_upload_size_mb' } });
    const mb = config ? Number(config.value) : DEFAULT_MAX_MB;
    return (Number.isFinite(mb) && mb > 0 ? mb : DEFAULT_MAX_MB) * 1024 * 1024;
  } catch {
    return DEFAULT_MAX_MB * 1024 * 1024;
  }
}

export async function getMaxUploadMB() {
  const bytes = await getMaxUploadBytes();
  return Math.round(bytes / 1024 / 1024);
}

function ensureCourseDir(courseId) {
  const dir = path.join(getUploadDir(), `course_${courseId}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function createCourseUpload(courseId) {
  const maxBytes = await getMaxUploadBytes();
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      try {
        cb(null, ensureCourseDir(courseId));
      } catch (err) {
        cb(err);
      }
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path.basename(file.originalname, ext).replace(/[^\w\u4e00-\u9fa5.-]/g, '_');
      cb(null, `${Date.now()}_${base}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return cb(new Error(`不支持的文件格式：${ext || '未知'}，请上传 PDF、DOCX、TXT 或 MD 文件`));
      }
      cb(null, true);
    },
  }).single('file');
}

export async function validateUploadSize(req, res, next) {
  const maxBytes = await getMaxUploadBytes();
  if (req.file && req.file.size > maxBytes) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({
      code: 400,
      message: `文件大小超过限制（最大 ${Math.round(maxBytes / 1024 / 1024)}MB）`,
    });
  }
  next();
}

export function toPublicUrl(filePath) {
  const relative = path.relative(getUploadDir(), filePath).split(path.sep).join('/');
  return `/uploads/${relative}`;
}

export function deleteFileFromDisk(fileUrl) {
  if (!fileUrl?.startsWith('/uploads/')) return;
  const relative = fileUrl.replace(/^\/uploads\//, '');
  const fullPath = path.join(getUploadDir(), relative);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
