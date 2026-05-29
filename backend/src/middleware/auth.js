import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'smart-edu-dev-secret-key-2026';

// 黑名单 (内存 Map, 生产替换为 Redis)
const tokenBlacklist = new Map();

// 定时清理过期黑名单条目
setInterval(() => {
  const now = Date.now();
  for (const [token, expiry] of tokenBlacklist) {
    if (expiry < now) tokenBlacklist.delete(token);
  }
}, 60000);

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, username: user.username },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
}

export function blacklistToken(token) {
  try {
    const decoded = jwt.decode(token);
    const expiry = decoded?.exp ? decoded.exp * 1000 : Date.now() + 7200000;
    tokenBlacklist.set(token, expiry);
  } catch {}
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录' });
  }
  const token = header.split(' ')[1];
  
  // 检查黑名单
  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ code: 401, message: 'Token 已失效' });
  }
  
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    req.token = token;
    next();
  } catch {
    return res.status(401).json({ code: 401, message: 'Token 无效或已过期' });
  }
}

export function roleMiddleware(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ code: 403, message: '权限不足' });
    }
    next();
  };
}
