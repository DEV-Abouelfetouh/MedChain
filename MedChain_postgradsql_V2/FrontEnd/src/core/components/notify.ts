import { createToaster } from '@chakra-ui/react';

import { getErrorMessage } from '@/core/utils/errors';

export const toaster = createToaster({
  placement: 'top-end',
  pauseOnPageIdle: true,
});

export const notify = {
  success: (title: string, description?: string) =>
    toaster.create({ type: 'success', title, description, closable: true }),
  error: (error: unknown, title = 'Request failed') =>
    toaster.create({
      type: 'error',
      title,
      description: getErrorMessage(error),
      closable: true,
    }),
  info: (title: string, description?: string) =>
    toaster.create({ type: 'info', title, description, closable: true }),
};
