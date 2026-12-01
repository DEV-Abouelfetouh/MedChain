import { CORE_PATHS } from '@/core/routes/paths';
import type { FeatureModule } from '@/core/types';

import { LoginPage } from '../pages/LoginPage';

export const authModule: FeatureModule = {
  name: 'auth',
  publicRoutes: [{ path: CORE_PATHS.LOGIN, element: <LoginPage /> }],
};
