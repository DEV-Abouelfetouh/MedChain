import { Button } from '@chakra-ui/react';
import { FiCompass } from 'react-icons/fi';
import { Link } from 'react-router-dom';

import { EmptyState } from '@/core/components/States';
import { CORE_PATHS } from '@/core/routes/paths';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<FiCompass />}
      title="Page not found"
      description="The page you are looking for does not exist."
      action={
        <Button asChild colorPalette="teal" size="sm">
          <Link to={CORE_PATHS.HOME}>Back to dashboard</Link>
        </Button>
      }
    />
  );
}
