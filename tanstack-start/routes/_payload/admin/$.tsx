import { createFileRoute } from '@tanstack/react-router'
// /* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
// /* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
// import type { Metadata } from 'next'

import config from '@payload-config'
import { RootPage } from '@payloadcms/tanstack-start/client'
import { RootPageLoader } from '@payloadcms/tanstack-start/views'

// import { importMap } from './importMap.js'
import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'

// type Args = {
//   params: Promise<{
//     segments: string[]
//   }>
//   searchParams: Promise<{
//     [key: string]: string | string[]
//   }>
// }

// export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
//   generatePageMetadata({ config, params, searchParams })

// const Page = ({ params, searchParams }: Args) =>
//   RootPage({ config, importMap, params, searchParams })

// export default Page

const rootPageLoader = createServerFn({ method: 'GET' })
  .inputValidator((data: { params: { _splat?: string | undefined } }) => data)
  .handler(({ data: { params } }) =>
    RootPageLoader({
      config,
      importMap: {},
      params,
      searchParams: {},
    }),
  )

export const Route = createFileRoute('/_payload/admin/$')({
  component: RootPageComponent,
  loader: ({ params }) => rootPageLoader({ data: { params } }),
})

function RootPageComponent() {
  return RootPage({ loaderData: Route.useLoaderData() })
}
