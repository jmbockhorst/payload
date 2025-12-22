export function parseRouteSegments(params: { _splat?: string | undefined }): string[] {
  return params._splat?.split('/').filter(Boolean) || []
}
