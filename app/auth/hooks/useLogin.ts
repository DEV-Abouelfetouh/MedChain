import { useMutation } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '@/core/hooks/useAuth';
import { CORE_PATHS } from '@/core/routes/paths';

import { authApi } from '../api/authApi';
import { notify } from '@/core/components/notify';

export function useLogin() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      signIn({ token: data.access_token, user: data.user, expiresAt: data.expires_at });
      notify.success(`Welcome, ${data.user.name}`);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from !== CORE_PATHS.LOGIN ? from : CORE_PATHS.HOME, { replace: true });
    },
  });
}
