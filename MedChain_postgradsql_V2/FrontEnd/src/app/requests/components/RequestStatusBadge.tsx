import { Badge } from '@chakra-ui/react';

import type { RequestStatus } from '../types';
import { REQUEST_STATUS_COLORS } from '../utils';

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge colorPalette={REQUEST_STATUS_COLORS[status] ?? 'gray'} textTransform="capitalize">
      {status}
    </Badge>
  );
}
