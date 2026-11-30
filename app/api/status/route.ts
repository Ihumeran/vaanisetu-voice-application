import { providerStatus, resolveKeys } from '@/lib/providers/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  return Response.json(providerStatus(resolveKeys(request)))
}
