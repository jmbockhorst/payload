import config from '@payload-config'
import { RootLayout } from '@payloadcms/tanstack-start/layouts'
import { RootLayoutLoader } from '@payloadcms/tanstack-start/views'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const loader = createServerFn({ method: 'GET' }).handler(async () => {
  return await RootLayoutLoader({ config, importMap: {} })
})

export const Route = createFileRoute('/_payload')({
  ...RootLayout,
  loader: async () => await loader(),
})
