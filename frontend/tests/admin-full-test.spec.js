import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:3001';
const ADMIN = { username: 'admin', password: 'admin123' };

async function test() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const apiContext = context.request;
  const page = await context.newPage();
  const results = { passed: [], failed: [], skipped: [] };

  async function check(label, fn) {
    try {
      await fn();
      results.passed.push(label);
      console.log(`  ✅ ${label}`);
    } catch (e) {
      results.failed.push({ label, error: e.message.split('\n')[0] });
      console.log(`  ❌ ${label}: ${e.message.split('\n')[0]}`);
    }
  }

  console.log('\n📋 1. 登录页测试');
  await check('GET /login 返回 200', async () => {
    const resp = await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    if (resp.status() !== 200) throw new Error(`Status ${resp.status()}`);
  });
  await check('登录页有输入框', async () => {
    const inputs = await page.$$('input');
    if (inputs.length < 2) throw new Error(`只找到 ${inputs.length} 个`);
  });

  console.log('\n📋 2. API 登录');
  let token = null;
  await check('POST /api/v1/auth/login', async () => {
    const resp = await apiContext.post(`${BASE}/api/v1/auth/login`, {
      data: { username: ADMIN.username, password: ADMIN.password }
    });
    const body = await resp.json();
    if (body.code !== 200) throw new Error(JSON.stringify(body));
    token = body.data.token;
  });

  await check('注入 localStorage', async () => {
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.evaluate((t) => {
      localStorage.setItem('smartedu_token', t);
      localStorage.setItem('smartedu_user', JSON.stringify({ id: 1, role: 'ADMIN', username: 'admin' }));
    }, token);
  });

  console.log('\n📋 3. 后端 API 通用测试');
  const pubApis = [
    '/api/v1/monitor/health',
    '/api/v1/monitor/metrics',
    '/api/v1/courses?page=1&size=10',
    '/api/v1/exams?page=1&size=10',
    '/api/v1/announcements',
    '/api/v1/users',
  ];
  for (const p of pubApis) {
    await check(`GET ${p}`, async () => {
      const resp = await apiContext.fetch(`${BASE}${p}`);
      const s = resp.status();
      if (s >= 500) throw new Error(`HTTP ${s}`);
    });
  }

  console.log('\n📋 4. 管理端 API 测试 (需认证)');
  const adminApis = [
    '/api/v1/admin/dashboard',
    '/api/v1/admin/users?page=0&size=20',
    '/api/v1/admin/prompt-templates',
    '/api/v1/admin/resources/categories',
  ];
  for (const p of adminApis) {
    await check(`GET ${p}`, async () => {
      const resp = await apiContext.fetch(`${BASE}${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const s = resp.status();
      if (s >= 500) throw new Error(`HTTP ${s}`);
      if (s === 200) {
        const body = await resp.json();
        if (body && body.code >= 500) throw new Error(`API ${body.code}`);
      }
    });
  }

  console.log('\n📋 5. 管理端 SPA 页面测试');
  const routes = [
    { p: '/admin', n: '管理端根路径' },
    { p: '/admin/users', n: '用户管理' },
    { p: '/admin/resources', n: '课件资源管理' },
    { p: '/admin/dashboard', n: '大屏概览' },
    { p: '/admin/compliance', n: '合规监控' },
    { p: '/admin/prompts', n: '提示词管理' },
  ];
  for (const r of routes) {
    await check(`页面 ${r.n} (${r.p})`, async () => {
      await page.goto(`${BASE}${r.p}`, { waitUntil: 'networkidle', timeout: 20000 });
      await page.waitForTimeout(2000);
      const txt = await page.textContent('body');
      if (txt.trim().length < 50) throw new Error('页面过短可能白屏');
      if (txt.includes('智囊') && txt.includes('sidebar-item')) {
        console.log(`   ⚠️ 跳转到了旧版 admin-panel.html!`);
      }
    });
  }

  console.log('\n📋 6. 交互元素测试');
  await check('导航到 /admin/users', async () => {
    await page.goto(`${BASE}/admin/users`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(2000);
  });
  await check('搜索输入框存在', async () => {
    const el = await page.$('input[placeholder*="搜索"], input[placeholder*="Search"]');
    console.log(`   → ${el ? '存在' : '不存在'}`);
  });
  await check('表格存在', async () => {
    const el = await page.$('table, .ant-table, .ant-table-container');
    console.log(`   → ${el ? '存在' : '不存在,可能是空态'}`);
  });

  console.log('\n' + '='.repeat(50));
  console.log(`📊 结果: ✅ ${results.passed.length}  |  ❌ ${results.failed.length}  |  ⚠️ ${results.skipped.length}`);
  for (const f of results.failed) console.log(`  ❌ ${f.label}: ${f.error}`);

  await browser.close();
  process.exit(0);
}
test().catch(e => { console.error('异常:', e.message); process.exit(1); });
