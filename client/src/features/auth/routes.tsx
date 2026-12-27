import type { RouteObject } from 'react-router'
import { AuthLayout } from '@/app/layouts'
import { GuestRoute } from '@/app/components/routing'
import { paths } from '../../shared/config/paths'

export const authRoutes: RouteObject[] = [
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: paths.login },
          { path: paths.register },
        ],
      },
    ],
  },
]