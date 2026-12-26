// Deliberately insecure mock fixture for AlphaSkill evaluation tests ONLY.
// No real credentials or provider-shaped token literals are committed in this file
// so public GitHub secret scanning / push protection stays free of false-positive blocks.
// Full provider-prefix synthetic tokens (AWS/OpenAI/GitHub/Slack) are assembled dynamically
// in temporary directories at runtime inside evals/tests/ and evals/run-evals.mjs.
import { missingHelper } from './does-not-exist.mjs';

export const password = 'mock_fixture_value_not_real';
export const MOCK_PHONE = '555-019-2834';
export const MOCK_EMAIL = 'mock-person@mock-domain.invalid';

export function unsafeHandler(req, res) {
  const isAdmin = req.body.isAdmin;
  const result = eval(req.query.expr);
  res.json({ isAdmin, result, helper: missingHelper });
}
