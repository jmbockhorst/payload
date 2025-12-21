import { formatAdminURL } from 'payload/shared'

import type { RouterContextValue } from '../providers/Router/index.js'

type GoBackProps = {
  adminRoute: string
  collectionSlug: string
  router: RouterContextValue
  serverURL?: string
}

export const handleGoBack = ({ adminRoute, collectionSlug, router, serverURL }: GoBackProps) => {
  const redirectRoute = formatAdminURL({
    adminRoute,
    path: collectionSlug ? `/collections/${collectionSlug}` : '/',
    serverURL,
  })
  router.push(redirectRoute)
}
