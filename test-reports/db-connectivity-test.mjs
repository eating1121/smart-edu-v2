/**
 * SmartEDU v2 — 数据库连通性测试
 * 验证三端数据库数据一致性和完整性
 *
 * 运行: node test-reports/db-connectivity-test.js
 */

const BACKENDS = [
  { name: '管理端', base: 'http://localhost:8083', login: { username: 'admin', password: 'admin123' } },
  { name: '教师端', base: 'http://localhost:8081', login: { username: 'teacher', password: 'teacher123' } },
  { name: '学生端', base: 'http://localhost:8082', login: { username: 'student', password: 'student123' } },
];

async function getToken(be) {
  const res = await fetchJson(`${be.base}/api/v1/auth/login`, {
    method: 'POST',
    body: JSON.stringify(be.login),
  });
  if (res.ok && res.data?.code === 200) return res.data.data.token;
  return null;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    timeout: 5000,
  }).catch(e => ({ ok: false, error: e.message }));
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  try { return { ok: true, data: await res.json() }; }
  catch (e) { return { ok: false, error: e.message }; }
}

async function testBackend(be) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`  🔍 测试: ${be.name} (${be.base})`);
  console.log(`${'='.repeat(50)}`);

  const results = [];

  // 1. 登录连通性
  const token = await getToken(be);
  const loginOk = !!token;
  results.push({ test: '1.1 登录接口', ok: loginOk, detail: loginOk ? '✅' : `❌ 使用 ${be.login.username}/${be.login.password} 登录失败` });

  const auth = token ? { Authorization: `Bearer ${token}` } : {};

  // 2. 用户数据
  const usersRes = await fetchJson(`${be.base}/api/v1/users?page=1&size=20`, { headers: auth });
  if (usersRes.ok && usersRes.data?.code === 200) {
    const users = usersRes.data.data?.content || usersRes.data.data || [];
    const admin = users.filter(u => u.role === 'ADMIN' || u.role === 'admin');
    const teachers = users.filter(u => u.role === 'TEACHER' || u.role === 'teacher');
    const students = users.filter(u => u.role === 'STUDENT' || u.role === 'student');
    results.push({ test: '2.1 用户总数', ok: users.length >= 10, detail: `${users.length} (期望≥10)` });
    results.push({ test: '2.2 管理员数', ok: admin.length >= 1, detail: `${admin.length} (期望≥1)` });
    results.push({ test: '2.3 教师数', ok: teachers.length >= 3, detail: `${teachers.length} (期望≥3)` });
    results.push({ test: '2.4 学生数', ok: students.length >= 6, detail: `${students.length} (期望≥6)` });
  } else {
    results.push({ test: '2.0 用户列表接口', ok: false, detail: `❌ ${usersRes.error || 'no data'}` });
  }

  // 3. 课程数据
  const coursesRes = await fetchJson(`${be.base}/api/v1/courses`, { headers: auth });
  if (coursesRes.ok) {
    const courses = Array.isArray(coursesRes.data?.data) ? coursesRes.data.data : [];
    results.push({ test: '3.1 课程总数', ok: courses.length >= 6, detail: `${courses.length} (期望≥6)` });
  } else {
    results.push({ test: '3.0 课程接口', ok: false, detail: `❌ ${coursesRes.error}` });
  }

  // 4. 考试数据
  if (be.name === '学生端') {
    const examsRes = await fetchJson(`${be.base}/api/v1/students/5/exams`, { headers: auth });
    if (examsRes.ok) {
      const exams = Array.isArray(examsRes.data?.data) ? examsRes.data.data : [];
      results.push({ test: '4.1 考试数', ok: exams.length > 0, detail: `${exams.length} (期望>0)` });
    } else results.push({ test: '4.0 考试接口', ok: false, detail: `❌ ${examsRes.error}` });

    // 5. 成绩数据
    const gradesRes = await fetchJson(`${be.base}/api/v1/students/5/grades`, { headers: auth });
    if (gradesRes.ok) {
      const grades = Array.isArray(gradesRes.data?.data) ? gradesRes.data.data : [];
      results.push({ test: '5.1 成绩记录', ok: grades.length > 0, detail: `${grades.length} (期望>0)` });
    } else results.push({ test: '5.0 成绩接口', ok: false, detail: `❌ ${gradesRes.error}` });

    // 6. 错题数据
    const wrongRes = await fetchJson(`${be.base}/api/v1/students/5/wrong-questions`, { headers: auth });
    if (wrongRes.ok) {
      const wrong = Array.isArray(wrongRes.data?.data) ? wrongRes.data.data : [];
      results.push({ test: '6.1 错题数', ok: wrong.length > 0, detail: `${wrong.length} (期望>0)` });
    } else results.push({ test: '6.0 错题接口', ok: false, detail: `❌ ${wrongRes.error}` });
  }

  // 7. 公告数据
  const annRes = await fetchJson(`${be.base}/api/v1/announcements`, { headers: auth });
  if (annRes.ok) {
    const anns = Array.isArray(annRes.data?.data) ? annRes.data.data : [];
    results.push({ test: '7.1 公告数', ok: anns.length > 0, detail: `${anns.length} (期望>0)` });
  } else results.push({ test: '7.0 公告接口', ok: false, detail: `❌ ${annRes.error}` });

  // 8. 教师端专用测试
  if (be.name === '教师端') {
    const tCoursesRes = await fetchJson(`${be.base}/api/v1/teachers/courses`, { headers: auth });
    if (tCoursesRes.ok) {
      const tc = Array.isArray(tCoursesRes.data?.data) ? tCoursesRes.data.data : [];
      results.push({ test: '8.1 教师课程数', ok: tc.length >= 2, detail: `${tc.length} (期望≥2)` });
    } else results.push({ test: '8.0 教师课程接口', ok: false, detail: `❌ ${tCoursesRes.error}` });
  }

  // 9. 管理端专用测试
  if (be.name === '管理端') {
    const dashRes = await fetchJson(`${be.base}/api/v1/admin/dashboard`, { headers: auth });
    results.push({ test: '9.1 仪表盘数据', ok: dashRes.ok, detail: dashRes.ok ? '✅' : `❌ ${dashRes.error}` });

    const promptsRes = await fetchJson(`${be.base}/api/v1/admin/prompt-templates?page=1&size=20`, { headers: auth });
    if (promptsRes.ok) {
      const prompts = promptsRes.data.data?.content || promptsRes.data.data || [];
      const count = Array.isArray(prompts) ? prompts.length : 0;
      results.push({ test: '9.2 提示词模板', ok: count >= 6, detail: `${count} (期望≥6)` });
    } else results.push({ test: '9.2 提示词接口', ok: false, detail: `❌ ${promptsRes.error}` });
  }

  // 打印结果
  let passed = 0, failed = 0;
  for (const r of results) {
    console.log(`  ${r.ok ? '✅' : '❌'} ${r.test}: ${r.detail}`);
    if (r.ok) passed++; else failed++;
  }
  console.log(`  结果: ${passed}/${results.length} 通过, ${failed} 失败`);
  return { passed, failed, total: results.length };
}

async function main() {
  console.log('='.repeat(50));
  console.log('  SmartEDU v2 数据库连通性测试');
  console.log('='.repeat(50));

  let totalPassed = 0, totalFailed = 0, totalTests = 0;
  for (const be of BACKENDS) {
    const result = await testBackend(be);
    totalPassed += result.passed;
    totalFailed += result.failed;
    totalTests += result.total;
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`  总结果: ${totalPassed}/${totalTests} 通过, ${totalFailed} 失败`);
  console.log(`${'='.repeat(50)}`);
  process.exit(totalFailed > 0 ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
