import type { ServerFunctionClient } from 'payload'

import config from '@payload-config'
import { RootLayout, RootLayoutHead } from '@payloadcms/tanstack-start/layouts'
import { handleServerFunctions, RootLayoutLoader } from '@payloadcms/tanstack-start/views'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const loader = createServerFn({ method: 'GET' }).handler(async () => {
  return await RootLayoutLoader({ config, importMap: {} })
})

const serverFunctionHandler: ServerFunctionClient = async (args) => {
  return handleServerFunctions({
    ...args,
    config,
    importMap: {},
  })
}

const serverFunction: ServerFunctionClient = createServerFn({ method: 'POST' }).handler(
  ({ data }) => serverFunctionHandler(data),
)

export const Route = createFileRoute('/_payload')({
  component: RootLayoutComponent,
  head: RootLayoutHead,
  loader: async () => await loader(),
})

function RootLayoutComponent() {
  return RootLayout({ loaderData: Route.useLoaderData(), serverFunction })
}
