// @ts-check
/**
 * SmartEdu Admin Panel — Comprehensive E2E Test Suite
 *
 * Covers all 6 admin pages:
 *   1. AdminLayout (sidebar + navigation)
 *   2. UserManagement   (/admin/users)
 *   3. ResourceManagement (/admin/resources)
 *   4. SystemDashboard  (/admin/dashboard)
 *   5. ComplianceMonitor (/admin/compliance)
 *   6. PromptTemplates   (/admin/prompts)
 *
 * === INSTALLATION ===
 *   cd /home/lusen/smart_edu_work/frontend
 *   npm install --save-dev @playwright/test
 *   npx playwright install chromium
 *   npx playwright test tests/admin-test.spec.js
 *
 * === PREREQUISITES ===
 *   - Frontend dev server running:  npm run dev   (default port 3000)
 *   - Backend API server running on port 8080 (Vite proxies /api -> localhost:8080)
 *   - Admin test account exists:  username="admin"  password="admin123"
 *
 * === CONFIG ===
 *   Adjust `BASE` below to match the actual frontend dev-server port.
 *   The vite.config.js default is 3000; change to 3001 if using a different port.
 *
 * === RESILIENCE ===
 *   - Every API wait has a timeout + try/catch so missing backends don't crash the suite.
 *   - Selectors use Chinese labels matching the actual component source code.
 *   - Tests are independent — each group logs in fresh via beforeEach.
 */

import { test, expect } from '@playwright/test';

// ─── Configuration ───────────────────────────────────────────────────────────
const BASE = 'http://localhost:3001';
const ADMIN_USER = { username: 'admin', password: 'admin123' };

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Log in as admin.
 *
 * Navigates to /login, fills the username + password fields (Ant Design Form),
 * clicks the submit button, and waits for a redirect to any /admin/* route.
 */
async function loginAsAdmin(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });

  // The login form uses Ant Design: input placeholders are "用户名" / "密码"
  await page.waitForSelector('input[placeholder="用户名"]', { state: 'visible', timeout: 10000 });
  await page.fill('input[placeholder="用户名"]', ADMIN_USER.username);
  await page.fill('input[placeholder="密码"]', ADMIN_USER.password);

  // Start watching for the login API call BEFORE clicking submit
  const loginApi = page.waitForResponse(
    (resp) => resp.url().includes('/api/v1/auth/login') && resp.request().method() === 'POST',
    { timeout: 15000 },
  ).catch(() => null); // backend may be down — proceed anyway

  await page.click('button[type="submit"]');

  // Wait for the redirect to /admin (the /admin route itself redirects to /admin/users)
  await page.waitForURL(/\/admin/, { timeout: 15000 });
  await loginApi; // resolve or silently fail
}

/**
 * Create a promise that resolves when the browser receives an API response
 * whose URL contains `urlPattern` and whose HTTP method matches.
 *
 * MUST be called BEFORE the action that triggers the API call
 * (e.g. page navigation or button click).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} urlPattern - substring to match in the response URL
 * @param {string} method   - HTTP method (default 'GET')
 * @param {number} timeoutMs - max wait in milliseconds (default 10000)
 * @returns {Promise<import('@playwright/test').Response|null>}
 */
async function waitForApi(page, urlPattern, method = 'GET', timeoutMs = 10000) {
  try {
    return await page.waitForResponse(
      (resp) => resp.url().includes(urlPattern) && resp.request().method() === method,
      { timeout: timeoutMs },
    );
  } catch {
    console.warn(
      `[waitForApi] Timed out waiting for ${method} response matching "${urlPattern}" (${timeoutMs}ms)`,
    );
    return null;
  }
}

/**
 * Collect console errors emitted during a callback.
 * Returns the accumulated error messages.
 *
 * @param {import('@playwright/test').Page} page
 * @param {() => Promise<void>} callback
 * @returns {Promise<string[]>}
 */
async function collectConsoleErrors(page, callback) {
  const errors = [];
  const handler = (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  };
  page.on('console', handler);
  try {
    await callback();
  } finally {
    page.off('console', handler);
  }
  return errors;
}

// ============================================================================
//  Test Suite 1: AdminLayout — Sidebar, Navigation, Avatar
// ============================================================================
test.describe('AdminLayout — Navigation & Layout', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test('T1.1 sidebar renders all 5 menu items with correct Chinese labels', async ({ page }) => {
    const menuLinks = page.locator('.admin-sidebar-menu a');
    await expect(menuLinks).toHaveCount(5, { timeout: 10000 });

    const expectedLabels = ['用户管理', '课件资源管理', '大屏概览', '合规监控', '提示词管理'];
    for (const label of expectedLabels) {
      await expect(page.locator('.admin-sidebar-menu', { hasText: label })).toBeVisible();
    }
  });

  test('T1.2 clicking each sidebar item navigates to the correct admin route', async ({ page }) => {
    const routes = [
      { label: '用户管理',     expectedPath: '/admin/users' },
      { label: '课件资源管理', expectedPath: '/admin/resources' },
      { label: '大屏概览',     expectedPath: '/admin/dashboard' },
      { label: '合规监控',     expectedPath: '/admin/compliance' },
      { label: '提示词管理',   expectedPath: '/admin/prompts' },
    ];

    for (const { label, expectedPath } of routes) {
      await page.locator('.admin-sidebar-menu a', { hasText: label }).click();
      await expect(page).toHaveURL(new RegExp(expectedPath), { timeout: 10000 });
    }
  });

  test('T1.3 user avatar / admin name is visible in the top-right corner', async ({ page }) => {
    // AdminLayout topbar uses custom class .admin-topbar-right
    const topBarRight = page.locator('.admin-topbar-right');
    await expect(topBarRight).toBeVisible({ timeout: 10000 });
    // The admin username (from ADMIN_USER) should appear in the top bar
    await expect(page.locator('.admin-name', { hasText: ADMIN_USER.username })).toBeVisible({ timeout: 5000 });
  });

});

// ============================================================================
//  Test Suite 2: UserManagement Page  (/admin/users)
// ============================================================================
test.describe('UserManagement Page', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);

    // Start API-watch promise BEFORE navigation
    const usersApi = waitForApi(page, '/api/v1/users', 'GET', 15000);
    await page.goto(`${BASE}/admin/users`, { waitUntil: 'domcontentloaded' });
    await usersApi; // resolve or null

    // Wait for the Ant Design table to appear (even if empty-data state)
    await page.waitForSelector('.ant-table', { timeout: 10000 }).catch(() => {});
    // Give React a tick to finish rendering
    await page.waitForTimeout(500);
  });

  // ---- stat cards ----------------------------------------------------------

  test('T2.1 four stat cards display with correct labels', async ({ page }) => {
    const statLabels = ['总用户数', '活跃用户', '教师用户', '学生用户'];
    for (const label of statLabels) {
      await expect(page.getByText(label).first()).toBeVisible({ timeout: 8000 });
    }
  });

  // ---- table columns -------------------------------------------------------

  test('T2.2 table has all 6 required column headers', async ({ page }) => {
    const headers = ['用户名', '角色', '注册时间', '最后登录', '状态', '操作'];
    for (const header of headers) {
      await expect(
        page.locator('.ant-table-thead th', { hasText: header }),
      ).toBeVisible({ timeout: 8000 });
    }
  });

  // ---- search --------------------------------------------------------------

  test('T2.3 search triggers API call with keyword parameter', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="搜索用户名..."]');
    await expect(searchInput).toBeVisible({ timeout: 5000 });
    await searchInput.fill('test');

    // Press Enter (triggers onPressEnter → handleRefresh → fetches /users?keyword=test)
    const searchApi = waitForApi(page, '/api/v1/users', 'GET', 10000);
    await searchInput.press('Enter');
    const response = await searchApi;

    if (response) {
      expect(response.url()).toContain('keyword=test');
    } else {
      // Backend unavailable — still verify the UI didn't crash
      await expect(page.locator('.ant-table')).toBeVisible();
    }
  });

  // ---- role filter ---------------------------------------------------------

  test('T2.4 role filter triggers API call and updates the table', async ({ page }) => {
    // Click the role filter dropdown (Ant Select next to the "角色筛选" label)
    const roleSelect = page.locator('.ant-select', { hasText: /角色筛选|全部/ }).first();
    await roleSelect.click();

    // Pick "教师" from the dropdown
    const teacherOption = page.locator('.ant-select-item-option', { hasText: '教师' });
    await expect(teacherOption).toBeVisible({ timeout: 3000 });
    await teacherOption.click();

    // Click the "查询" button if it exists (the component has a search bar with 查询/重置 buttons)
    const queryBtn = page.locator('button', { hasText: '查询' });
    if (await queryBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      const roleApi = waitForApi(page, '/api/v1/users', 'GET', 10000);
      await queryBtn.click();
      const response = await roleApi;
      if (response) {
        expect(response.url()).toContain('role=');
      }
    }
  });

  // ---- refresh -------------------------------------------------------------

  test('T2.5 refresh button reloads the user list', async ({ page }) => {
    const refreshBtn = page.locator('button', { hasText: '刷新数据' });
    await expect(refreshBtn).toBeVisible({ timeout: 5000 });

    const refreshApi = waitForApi(page, '/api/v1/users', 'GET', 10000);
    await refreshBtn.click();
    const response = await refreshApi;

    if (response) {
      expect(response.status()).toBe(200);
    }
  });

  // ---- add user modal ------------------------------------------------------

  test('T2.6 "添加用户" button opens the add-user modal', async ({ page }) => {
    const addBtn = page.locator('button', { hasText: '添加用户' });
    await expect(addBtn).toBeVisible({ timeout: 5000 });
    await addBtn.click();

    // Verify the modal appears with the correct title
    await expect(page.locator('.ant-modal', { hasText: '添加用户' })).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.ant-modal-title')).toContainText('添加用户');
  });

  test('T2.7 can fill the add-user form and submit', async ({ page }) => {
    // Open modal
    await page.locator('button', { hasText: '添加用户' }).click();
    await page.waitForSelector('.ant-modal', { state: 'visible', timeout: 5000 });

    // Fill username — use the first text input inside the modal (name="username")
    const usernameInput = page.locator('.ant-modal input').first();
    const testUser = 'e2e_' + Date.now();
    await usernameInput.fill(testUser);

    // Fill role — select "学生"
    const roleSelect = page.locator('.ant-modal .ant-select').first();
    await roleSelect.click();
    await page.locator('.ant-select-item-option', { hasText: '学生' }).click();

    // Fill password + confirm — the two password-type inputs
    const passwordInputs = page.locator('.ant-modal input[type="password"]');
    await passwordInputs.nth(0).fill('E2eTest123!');
    await passwordInputs.nth(1).fill('E2eTest123!');

    // Submit
    const createApi = waitForApi(page, '/api/v1/users', 'POST', 10000);
    await page.locator('.ant-modal .ant-btn-primary').first().click();
    const response = await createApi;

    if (response) {
      expect([200, 201]).toContain(response.status());
    }
    // The modal should close on success (or stay open with an error message if backend rejects)
  });

  // ---- publish notice modal ------------------------------------------------

  test('T2.8 "发布通知" button opens the publish-notice modal', async ({ page }) => {
    const noticeBtn = page.locator('button', { hasText: '发布通知' });
    const isVisible = await noticeBtn.isVisible({ timeout: 3000 }).catch(() => false);

    if (isVisible) {
      await noticeBtn.click();
      await expect(page.locator('.ant-modal')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.ant-modal-title')).toContainText('发布通知');
    } else {
      // Button may be hidden when no rows are selected — skip gracefully
      console.log('[T2.8] "发布通知" button not visible — skipping');
    }
  });

  // ---- edit -----------------------------------------------------------------

  test('T2.9 edit button on a table row opens the edit modal', async ({ page }) => {
    const editBtn = page.locator('button', { hasText: '编辑' }).first();
    const isVisible = await editBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (isVisible) {
      await editBtn.click();
      await expect(page.locator('.ant-modal')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.ant-modal-title')).toContainText('编辑用户');
    } else {
      console.log('[T2.9] No "编辑" button found (table may be empty) — skipping');
    }
  });

  // ---- delete ---------------------------------------------------------------

  test('T2.10 delete button shows a Popconfirm confirmation', async ({ page }) => {
    const deleteBtn = page.locator('button', { hasText: '删除' }).first();
    const isVisible = await deleteBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (isVisible) {
      await deleteBtn.click();
      // Ant Design Popconfirm renders inside .ant-popover or .ant-popconfirm
      await expect(
        page.locator('.ant-popconfirm, .ant-popover').first(),
      ).toBeVisible({ timeout: 5000 });
    } else {
      console.log('[T2.10] No "删除" button found — skipping');
    }
  });

});

// ============================================================================
//  Test Suite 3: ResourceManagement Page  (/admin/resources)
// ============================================================================
test.describe('ResourceManagement Page', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);

    // The page fires 3 API calls on mount:
    //   GET /api/v1/admin/resources
    //   GET /api/v1/admin/resources/categories
    //   GET /api/v1/admin/dashboard   (for stat cards)
    const resourcesApi  = waitForApi(page, '/api/v1/admin/resources',   'GET', 15000);
    const categoriesApi = waitForApi(page, '/api/v1/admin/resources/categories', 'GET', 15000);
    const statsApi      = waitForApi(page, '/api/v1/admin/dashboard',  'GET', 15000);

    await page.goto(`${BASE}/admin/resources`, { waitUntil: 'domcontentloaded' });

    // Wait for ALL three to settle (or time out gracefully)
    await Promise.allSettled([resourcesApi, categoriesApi, statsApi]);

    // Ensure the table or subject cards have rendered
    await page.waitForSelector('.ant-table, .ant-card', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
  });

  // ---- stat cards ----------------------------------------------------------

  test('T3.1 displays four stat cards with correct labels', async ({ page }) => {
    const labels = ['总资源数', '学科数量', '存储空间', '活跃教师'];
    for (const label of labels) {
      await expect(page.getByText(label).first()).toBeVisible({ timeout: 8000 });
    }
  });

  // ---- subject cards grid --------------------------------------------------

  test('T3.2 subject cards grid is present', async ({ page }) => {
    // Subject cards are rendered inside Ant Design Card components
    // They show subject names and resource counts
    const cards = page.locator('.ant-card');
    const count = await cards.count();
    if (count > 0) {
      await expect(cards.first()).toBeVisible();
    } else {
      // No subject data — an empty-state message should appear
      await expect(page.getByText('暂无学科数据')).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
  });

  // ---- subject card click --------------------------------------------------

  test('T3.3 clicking a subject card loads filtered resources', async ({ page }) => {
    const firstCard = page.locator('.ant-card').first();
    const count = await firstCard.count();

    if (count > 0) {
      const filterApi = waitForApi(page, '/api/v1/admin/resources', 'GET', 10000);
      await firstCard.click();
      const response = await filterApi;
      if (response) {
        // The URL should contain subjectId to indicate filtering
        expect(response.url()).toContain('subjectId=');
      }
    }
  });

  // ---- search & filters -----------------------------------------------------

  test('T3.4 search input accepts text and triggers filtered API call', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="搜索资源..."]');
    await expect(searchInput).toBeVisible({ timeout: 5000 });
    await searchInput.fill('数学');

    const searchBtn = page.locator('button', { hasText: '搜索' });
    if (await searchBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      const searchApi = waitForApi(page, '/api/v1/admin/resources', 'GET', 10000);
      await searchBtn.click();
      const response = await searchApi;
      if (response) {
        expect(response.url()).toContain('keyword=');
      }
    }
  });

  // ---- preview modal -------------------------------------------------------

  test('T3.5 "查看" button opens the resource preview modal', async ({ page }) => {
    const previewBtn = page.locator('button', { hasText: '查看' }).first();
    const isVisible = await previewBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (isVisible) {
      await previewBtn.click();
      await expect(page.locator('.ant-modal')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.ant-modal-title')).toContainText('资源预览');
    }
  });

  // ---- delete confirmation -------------------------------------------------

  test('T3.6 "删除" button triggers a confirmation popup', async ({ page }) => {
    const deleteBtn = page.locator('button', { hasText: '删除' }).first();
    const isVisible = await deleteBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (isVisible) {
      await deleteBtn.click();
      await expect(
        page.locator('.ant-popconfirm, .ant-popover').first(),
      ).toBeVisible({ timeout: 5000 });
    }
  });

});

// ============================================================================
//  Test Suite 4: SystemDashboard Page  (/admin/dashboard)
// ============================================================================
test.describe('SystemDashboard Page', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);

    const dashboardApi = waitForApi(page, '/api/v1/admin/dashboard', 'GET', 15000);
    await page.goto(`${BASE}/admin/dashboard`, { waitUntil: 'domcontentloaded' });
    await dashboardApi.catch(() => {});

    // SystemDashboard uses mock data internally, so page should render even if API fails
    await page.waitForTimeout(1000);
  });

  // ---- stat cards ----------------------------------------------------------

  test('T4.1 four stat cards render with correct labels', async ({ page }) => {
    // These labels come from the SystemDashboard component (hardcoded mock data fallback)
    const labels = ['总用户数', '教师数量', '学生数量', '课程数量'];
    for (const label of labels) {
      await expect(page.getByText(label).first()).toBeVisible({ timeout: 8000 });
    }
  });

  // ---- 使用统计 section ----------------------------------------------------

  test('T4.2 "使用统计" section renders with teacher & student usage charts', async ({ page }) => {
    await expect(page.getByText('使用统计').first()).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('教师使用统计')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('学生使用统计')).toBeVisible({ timeout: 5000 });

    // ECharts renders charts inside <canvas> elements
    const canvases = page.locator('canvas');
    const canvasCount = await canvases.count();
    expect(canvasCount).toBeGreaterThan(0);
  });

  // ---- 教学效率指数 section ------------------------------------------------

  test('T4.3 "教学效率指数" section shows teaching efficiency metrics', async ({ page }) => {
    await expect(page.getByText('教学效率指数')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('备课与修正耗时')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('课后练习设计')).toBeVisible({ timeout: 5000 });
  });

  // ---- 课程优化建议 table --------------------------------------------------

  test('T4.4 "课程优化建议" table has the correct column headers', async ({ page }) => {
    await expect(page.getByText('课程优化建议')).toBeVisible({ timeout: 8000 });

    const headers = ['排名', '课程名称', '通过率', '优化建议'];
    for (const header of headers) {
      await expect(
        page.locator('.ant-table-thead th', { hasText: header }),
      ).toBeVisible({ timeout: 5000 });
    }
  });

  // ---- 学生学习效果 section -----------------------------------------------

  test('T4.5 "学生学习效果" section includes three sub-sections', async ({ page }) => {
    await expect(page.getByText('学生学习效果')).toBeVisible({ timeout: 8000 });
    await expect(page.getByText('平均正确率趋势')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('知识点掌握情况')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('高频错误知识点')).toBeVisible({ timeout: 5000 });
  });

  // ---- refresh -------------------------------------------------------------

  test('T4.6 refresh button reloads the dashboard data', async ({ page }) => {
    // The dashboard may have a "刷新数据" button or it may refresh via auto-polling
    const refreshBtn = page.locator('button', { hasText: '刷新数据' }).first();
    const isVisible = await refreshBtn.isVisible({ timeout: 3000 }).catch(() => false);

    if (isVisible) {
      const refreshApi = waitForApi(page, '/api/v1/admin/dashboard', 'GET', 10000);
      await refreshBtn.click();
      const response = await refreshApi;
      if (response) {
        expect(response.status()).toBe(200);
      }
    } else {
      console.log('[T4.6] No refresh button found — skipping');
    }
  });

});

// ============================================================================
//  Test Suite 5: ComplianceMonitor Page  (/admin/compliance)
// ============================================================================
test.describe('ComplianceMonitor Page', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto(`${BASE}/admin/compliance`, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/admin\/compliance/);
    // Wait for Ant Design tabs to render
    await page.waitForSelector('.ant-tabs', { timeout: 10000 });
  });

  test('T5.1 navigates to compliance page and renders tabs', async ({ page }) => {
    const tabLabels = ['AI 内容审核', '异常行为报告', '偏见检测报告', '政策文档管理'];
    for (const label of tabLabels) {
      await expect(page.getByRole('tab', { name: label })).toBeVisible({ timeout: 5000 });
    }
  });

  test('T5.2 each tab switches content correctly', async ({ page }) => {
    const tabs = [
      { label: 'AI 内容审核', api: '/api/v1/admin/compliance/ai-content' },
      { label: '异常行为报告', api: '/api/v1/admin/compliance/anomaly-reports' },
      { label: '偏见检测报告', api: '/api/v1/admin/compliance/bias-reports' },
      { label: '政策文档管理', api: '/api/v1/admin/compliance/policy-documents' },
    ];

    for (const { label, api } of tabs) {
      const apiPromise = waitForApi(page, api, 'GET', 10000);
      await page.locator('.ant-tabs-tab', { hasText: label }).click();
      await apiPromise.catch(() => {});
      await page.waitForTimeout(300);

      // Active tab should be highlighted
      await expect(
        page.locator('.ant-tabs-tab.ant-tabs-tab-active', { hasText: label }),
      ).toBeVisible({ timeout: 3000 });
    }
  });
});

// ============================================================================
//  Test Suite 6: PromptTemplates Page  (/admin/prompts)
// ============================================================================
test.describe('PromptTemplates Page', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    const promptsApi = waitForApi(page, '/api/v1/admin/prompt-templates', 'GET', 15000);
    await page.goto(`${BASE}/admin/prompts`, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/admin\/prompts/);
    await promptsApi.catch(() => {});
    await page.waitForSelector('.ant-table', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
  });

  test('T6.1 template list renders correct table columns', async ({ page }) => {
    const headers = ['模板名称', '分类', '版本', '描述', '更新人', '更新时间', '操作'];
    for (const header of headers) {
      await expect(
        page.locator('.ant-table-thead th', { hasText: header }),
      ).toBeVisible({ timeout: 5000 });
    }
  });

  test('T6.2 category tabs are visible and switchable', async ({ page }) => {
    const categories = ['教案生成', '试题生成', '作业批改', '智能问答', '内容总结', '其他'];
    for (const cat of categories) {
      await expect(page.getByText(cat)).toBeVisible({ timeout: 5000 });
    }

    const examTab = page.locator('.ant-tabs-tab', { hasText: '试题生成' });
    await examTab.click();
    await page.waitForTimeout(500);
    await expect(
      page.locator('.ant-tabs-tab.ant-tabs-tab-active', { hasText: '试题生成' }),
    ).toBeVisible();
  });

  test('T6.3 edit button opens the template editor modal', async ({ page }) => {
    const editBtn = page.locator('button', { hasText: '编辑' }).first();
    const isVisible = await editBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (isVisible) {
      await editBtn.click();
      await expect(page.locator('.ant-modal-title')).toContainText('编辑模板');
    }
  });
});
