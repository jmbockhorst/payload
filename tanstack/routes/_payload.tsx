import { createFileRoute, Outlet } from '@tanstack/react-router'

import { RootLayout } from '@payloadcms/tanstack/layouts'

export const Route = createFileRoute('/_payload')(RootLayout)
