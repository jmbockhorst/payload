import { createFileRoute, useParams } from '@tanstack/react-router'
// /* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
// /* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
// import type { Metadata } from 'next'

import config from '@payload-config'
// import { RootPage } from '@payloadcms/tanstack/views'

import { importMap } from './importMap.js'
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
  .handler(async ({ data }) => {
    const conf = await config
    // importMap
    return 'json'
  })

export const Route = createFileRoute('/_payload/admin/$')({
  loader: async ({ params }) => await rootPageLoader({ data: { params } }),
  component: () => <div>{JSON.stringify(Route.useLoaderData())}</div>,
})
