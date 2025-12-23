import config from '@payload-config'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
} from '@payloadcms/tanstack-start/routes'
import { createFileRoute } from '@tanstack/react-router'

export const GET = REST_GET(config)
export const POST = REST_POST(config)
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const OPTIONS = REST_OPTIONS(config)

export const Route = createFileRoute('/_payload/api/$')({
  server: {
    handlers: {
      DELETE,
      GET,
      OPTIONS,
      PATCH,
      POST,
    },
  },
})
