import { formatAdminURL } from 'payload/shared'

import type { RouterContextValue } from '../providers/Router/index.js'

type BackToDashboardProps = {
  adminRoute: string
  router: RouterContextValue
  serverURL?: string
}

export const handleBackToDashboard = ({ adminRoute, router, serverURL }: BackToDashboardProps) => {
  const redirectRoute = formatAdminURL({
    adminRoute,
    path: '/',
    serverURL,
  })
  router.push(redirectRoute)
}
