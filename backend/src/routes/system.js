import { Router } from 'express';
const router = Router();
router.get('/model/version', (req, res) => {
  res.json({ code: 200, data: { version: '1.0.0', model: 'deepseek-chat', status: 'active' } });
});
export default router;
