/**
 * SmartEDU v2 — 页面快照脚本
 * 遍历三端所有页面，截图 + 抓取DOM文本，输出到 test-reports/snapshots/
 * 用于验证测试选择器的准确性
 */
import { chromium } from 'playwright';
import fs from 'fs';

const ROLES = [
  {
    name: 'admin', port: 3013, login: { username: 'admin', password: 'admin123' },
    pages: [
      { name: '用户管理', path: '/admin/users' },
      { name: '课件资源管理', path: '/admin/resources' },
      { name: '大屏概览', path: '/admin/dashboard' },
      { name: '合规监控', path: '/admin/compliance' },
      { name: '提示词管理', path: '/admin/prompts' },
    ]
  },
  {
    name: 'teacher', port: 3011, login: { username: 'teacher', password: 'teacher123' },
    pages: [
      { name: '教学控制台', path: '/teacher' },
      { name: '课程管理', path: '/teacher/courses' },
      { name: '知识库管理', path: '/teacher/knowledge-base' },
      { name: '智能大纲生成', path: '/teacher/syllabus' },
      { name: '智能组卷', path: '/teacher/exams' },
      { name: '智能批改', path: '/teacher/grading' },
      { name: '学情分析', path: '/teacher/analytics' },
      { name: '通知管理', path: '/teacher/announcements' },
      { name: '学生沟通', path: '/teacher/messages' },
    ]
  },
  {
    name: 'student', port: 3012, login: { username: 'student', password: 'student123' },
    pages: [
      { name: '学习仪表盘', path: '/student' },
      { name: '课程中心', path: '/student/courses' },
      { name: '课程详情', path: '/student/courses/1' },
      { name: '知识图谱', path: '/student/courses/1/knowledge-graph' },
      { name: 'AI学习助手', path: '/student/ai-assistant' },
      { name: '练习助手', path: '/student/practice-assistant' },
      { name: '考试中心', path: '/student/exams' },
      { name: '考试答题', path: '/student/exams/3/take' },
      { name: '成绩中心', path: '/student/grades' },
      { name: '成绩详情', path: '/student/grades/1' },
      { name: '错题本', path: '/student/wrong-questions' },
      { name: '消息中心', path: '/student/messages' },
    ]
  },
];

const OUT_DIR = 'test-reports/snapshots';
fs.mkdirSync(OUT_DIR, { recursive: true });

async function snapshot() {
  const browser = await chromium.launch({ headless: true });

  for (const role of ROLES) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const roleDir = `${OUT_DIR}/${role.name}`;
    fs.mkdirSync(roleDir, { recursive: true });

    // Login
    console.log(`\n=== ${role.name} (port ${role.port}) ===`);
    await page.goto(`http://localhost:${role.port}/login`, { waitUntil: 'networkidle', timeout: 15000 }).catch(e => {
      console.log(`  ❌ Login page load failed: ${e.message}`);
    });
    await page.waitForTimeout(1000);
    await page.fill('input[placeholder="用户名"]', role.login.username);
    await page.fill('input[placeholder="密码"]', role.login.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);

    for (const p of role.pages) {
      console.log(`  📄 ${p.name} (${p.path})`);
      const safeName = p.name.replace(/[/\\?%*:|"<>]/g, '_');
      let textContent = '';
      let htmlSnippet = '';

      try {
        await page.goto(`http://localhost:${role.port}${p.path}`, {
          waitUntil: 'networkidle', timeout: 15000
        });
        await page.waitForTimeout(2000);

        // Screenshot
        await page.screenshot({ path: `${roleDir}/${safeName}.png`, fullPage: true });

        // Extract all visible text
        textContent = await page.evaluate(() => {
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
          const texts = [];
          let node;
          while (node = walker.nextNode()) {
            const text = node.textContent.trim();
            if (text && node.parentElement && node.parentElement.offsetParent !== null) {
              texts.push(text);
            }
          }
          return texts.join('\n');
        });

        // Get page title
        const title = await page.locator('h1, h2, h3, h4, h5').first().textContent().catch(() => 'N/A');

        // Extract interactive elements info
        const buttons = await page.locator('button').allTextContents().catch(() => []);
        const inputs = await page.locator('input, textarea, select').evaluateAll(elList =>
          elList.map(el => ({
            tag: el.tagName,
            placeholder: el.getAttribute('placeholder') || '',
            type: el.getAttribute('type') || '',
          }))
        ).catch(() => []);
        const tableHeaders = await page.locator('th').allTextContents().catch(() => []);
        const antSelects = await page.locator('.ant-select-selector').allTextContents().catch(() => []);

        // Write snapshot report
        const report = [
          `# ${role.name} — ${p.name}`,
          `Path: ${p.path}`,
          `Title: ${title}`,
          ``,
          `## Buttons (${buttons.length})`,
          ...buttons.filter(b => b.trim()).map(b => `- "${b.trim()}"`),
          ``,
          `## Inputs/Textareas (${inputs.length})`,
          ...inputs.map(inp => `- <${inp.tag}> type="${inp.type}" placeholder="${inp.placeholder}"`),
          ``,
          `## Table Headers (${tableHeaders.length})`,
          ...tableHeaders.filter(h => h.trim()).map(h => `- "${h.trim()}"`),
          ``,
          `## Ant Selects (${antSelects.length})`,
          ...antSelects.filter(s => s.trim()).map(s => `- "${s.trim()}"`),
          ``,
          `## Visible Text (${textContent.split('\n').filter(l => l).length} lines)`,
          textContent,
        ].join('\n');

        fs.writeFileSync(`${roleDir}/${safeName}.md`, report, 'utf-8');
        console.log(`    ✅ Screenshot + text saved`);

      } catch (e) {
        console.log(`    ❌ Failed: ${e.message}`);
        fs.writeFileSync(`${roleDir}/${safeName}_ERROR.md`, `Error: ${e.message}\nURL: http://localhost:${role.port}${p.path}`, 'utf-8');
      }
    }
    await context.close();
  }

  await browser.close();
  console.log(`\n✅ All snapshots saved to ${OUT_DIR}/`);
}

snapshot().catch(e => { console.error(e); process.exit(1); });
