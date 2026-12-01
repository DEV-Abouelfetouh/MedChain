import { Button } from '@chakra-ui/react';
import { FiLock } from 'react-icons/fi';
import { Link } from 'react-router-dom';

import { EmptyState } from '@/core/components/States';
import { CORE_PATHS } from '@/core/routes/paths';

export function ForbiddenPage() {
  return (
    <EmptyState
      icon={<FiLock />}
      title="Access denied"
      description="Your role does not have permission to open this page."
      action={
        <Button asChild colorPalette="teal" size="sm">
          <Link to={CORE_PATHS.HOME}>Back to dashboard</Link>
        </Button>
      }
    />
  );
}
