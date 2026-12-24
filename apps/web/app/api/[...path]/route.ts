import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: { path: string[] } };

async function proxy(request: NextRequest, context: RouteContext) {
  const baseUrl = process.env.API_INTERNAL_URL ?? process.env.API_URL;
  if (!baseUrl) {
    return NextResponse.json(
      { success: false, error: { code: 'API_NOT_CONFIGURED', message: 'API_INTERNAL_URL non configuré' } },
      { status: 503 },
    );
  }

  const method = request.method;
  const headers = new Headers(request.headers);
  for (const header of ['host', 'connection', 'content-length', 'transfer-encoding']) {
    headers.delete(header);
  }
  const body = method === 'GET' || method === 'HEAD' ? undefined : Buffer.from(await request.arrayBuffer());
  const target = `${baseUrl.replace(/\/$/, '')}/api/${context.params.path.join('/')}${request.nextUrl.search}`;

  try {
    const response = await fetch(target, {
      method,
      headers,
      body,
      cache: 'no-store',
      redirect: 'manual',
    });
    const responseHeaders = new Headers(response.headers);
    for (const header of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) {
      responseHeaders.delete(header);
    }
    return new NextResponse(response.body, { status: response.status, headers: responseHeaders });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'API_UNAVAILABLE', message: 'API indisponible' } },
      { status: 502 },
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
export async function POST(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
export async function PUT(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxy(request, context);
}
