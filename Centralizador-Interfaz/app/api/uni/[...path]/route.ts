import { NextRequest, NextResponse } from 'next/server';

const CENTRAL = process.env.CENTRAL_API_URL ?? 'http://localhost:3000/api';
// Solo lectura: se exporta únicamente GET y solo se permiten las 3 rutas del centralizador.
const ALLOWED = /^universities\/(students|[ABC]\/students(\/[\w.-]+)?)$/i;

export async function GET(_: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join('/');
  if (!ALLOWED.test(path)) return NextResponse.json({ message: 'Ruta no permitida' }, { status: 404 });
  try {
    const r = await fetch(`${CENTRAL}/${path}`, { cache: 'no-store' });
    return new NextResponse(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
  } catch {
    return NextResponse.json({ message: 'No se pudo conectar con el centralizador' }, { status: 502 });
  }
}
