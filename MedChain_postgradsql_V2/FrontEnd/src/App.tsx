import { RouterProvider } from 'react-router-dom';

import { AppProvider } from '@/core/components';
import { createAppRouter } from '@/core/routes';

import { authModule } from '@/app/auth/routes';
import { doctorModule } from '@/app/doctor/routes';
import { patientsModule } from '@/app/patients/routes';
import { receptionModule } from '@/app/reception/routes';
import { requestsModule } from '@/app/requests/routes';
import { usersModule } from '@/app/users/routes';

const router = createAppRouter([
  authModule,
  usersModule,
  patientsModule,
  requestsModule,
  receptionModule,
  doctorModule,
]);

export function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
}

export default App;
