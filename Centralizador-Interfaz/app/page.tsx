'use client';
import { useEffect, useMemo, useState } from 'react';

type Rec = {
  universityId: string; enroment: string; document: string; fullName: string; program: string;
  semester: string | null; academicYear: string | null; average: number | null;
  status: 'active' | 'inactive' | 'graduated';
};
const UNIS = ['TODAS', 'A', 'B', 'C'] as const;
const STATUS = { active: 'Activo', inactive: 'Inactivo', graduated: 'Graduado' };
const COLOR: Record<string, string> = { A: 'var(--A)', B: 'var(--B)', C: 'var(--C)', TODAS: '#8b8ff0' };
const ini = (n: string) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function Page() {
  const [uni, setUni] = useState<string>('TODAS');
  const [rows, setRows] = useState<Rec[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [program, setProgram] = useState('');
  const [info, setInfo] = useState('');

  const load = () => {
    setLoading(true); setErr(''); setProgram('');
    fetch(uni === 'TODAS' ? '/api/uni/universities/students' : `/api/uni/universities/${uni}/students`)
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.message ?? r.statusText); setRows(d); })
      .catch((e) => { setRows([]); setErr(e.message); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [uni]); // eslint-disable-line react-hooks/exhaustive-deps

  // Buscar: consulta la matrícula exacta en el endpoint /universities/:u/students/:matrícula
  // (en las 3 universidades si está en "Todas"); si no hay coincidencia, queda el filtro por texto.
  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    const t = q.trim();
    if (!t) return load();
    setLoading(true); setErr(''); setInfo('');
    const unis = uni === 'TODAS' ? ['A', 'B', 'C'] : [uni];
    const res = await Promise.all(unis.map((u) =>
      fetch(`/api/uni/universities/${u}/students/${encodeURIComponent(t)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null)));
    const found = res.filter(Boolean) as Rec[];
    if (found.length) { setRows(found); setInfo(`Matrícula ${t} encontrada en ${found.map((f) => 'Universidad ' + f.universityId).join(', ')}`); setLoading(false); }
    else { load(); setInfo(`No hay matrícula exacta "${t}"; mostrando coincidencias por nombre o documento`); }
  }
  const limpiar = () => { setQ(''); setInfo(''); load(); };

  const programs = useMemo(() => [...new Set(rows.map((r) => r.program))].sort(), [rows]);
  const shown = rows.filter((r) =>
    (!status || r.status === status) && (!program || r.program === program) &&
    `${r.fullName} ${r.document} ${r.enroment}`.toLowerCase().includes(q.toLowerCase()));
  const withAvg = shown.filter((r) => r.average != null);
  const avg = withAvg.length ? (withAvg.reduce((s, r) => s + r.average!, 0) / withAvg.length).toFixed(1) : '-';
  const maxAvg = Math.max(100, ...rows.map((r) => r.average ?? 0)); // shortcut: escalas distintas por universidad, barra relativa

  return (
    <main>
      <header>
        <div className="logo">U</div>
        <div><h1>UniConnect</h1><p className="sub">Centralizador académico · Universidades A, B y C</p></div>
        <span className="ro">🔒 Solo lectura</span>
      </header>

      <section className="stats">
        <div className="stat" style={{ '--c': COLOR[uni] } as React.CSSProperties}><small>Registros mostrados</small><b>{shown.length}</b></div>
        <div className="stat" style={{ '--c': 'var(--C)' } as React.CSSProperties}><small>Activos</small><b>{shown.filter((r) => r.status === 'active').length}</b></div>
        <div className="stat" style={{ '--c': 'var(--A)' } as React.CSSProperties}><small>Graduados</small><b>{shown.filter((r) => r.status === 'graduated').length}</b></div>
        <div className="stat" style={{ '--c': 'var(--B)' } as React.CSSProperties}><small>Promedio</small><b>{avg}</b></div>
      </section>

      <nav className="tabs">
        {UNIS.map((u) => (
          <button key={u} className={u === uni ? 'on' : ''} style={{ '--c': COLOR[u] } as React.CSSProperties} onClick={() => setUni(u)}>
            {u === 'TODAS' ? 'Todas' : `Universidad ${u}`}
          </button>
        ))}
      </nav>

      <form className="filters" onSubmit={buscar}>
        <input className="grow" placeholder="🔍 Nombre, documento o matrícula (ej. MAT-2026-001)" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" type="submit">Buscar</button>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={program} onChange={(e) => setProgram(e.target.value)}>
          <option value="">Todos los programas</option>
          {programs.map((p) => <option key={p}>{p}</option>)}
        </select>
        <button className="btn ghost" type="button" onClick={limpiar}>✕ Limpiar</button>
      </form>
      {info && <p className="foot" style={{ marginTop: -6 }}>ℹ {info}</p>}

      <div className="wrap">
        {loading ? <div className="msg">{[0, 1, 2, 3].map((i) => <div key={i} className="sk" style={{ margin: '18px 0' }} />)}</div>
          : err ? <div className="msg err">⚠ {err}</div> : (
            <div className="scroll"><table>
              <thead><tr><th>Univ.</th><th>Estudiante</th><th>Documento</th><th>Programa</th><th>Semestre</th><th>Gestión</th><th>Promedio</th><th>Estado</th></tr></thead>
              <tbody>
                {shown.map((r) => {
                  const c = { '--c': COLOR[r.universityId] ?? '#8b8ff0' } as React.CSSProperties;
                  return (
                    <tr key={r.universityId + r.enroment} style={c}>
                      <td><span className="uni">{r.universityId}</span></td>
                      <td><div className="who"><div className="av">{ini(r.fullName)}</div><div>{r.fullName}<small>{r.enroment}</small></div></div></td>
                      <td>{r.document}</td><td>{r.program}</td><td>{r.semester ?? '-'}</td><td>{r.academicYear ?? '-'}</td>
                      <td>{r.average == null ? '-' : <div className="avg"><b>{r.average}</b><div className="bar"><i style={{ width: `${Math.min(100, (r.average / maxAvg) * 100)}%` }} /></div></div>}</td>
                      <td><span className={`pill ${r.status}`}>{STATUS[r.status] ?? r.status}</span></td>
                    </tr>
                  );
                })}
                {!shown.length && <tr><td colSpan={8} className="msg">Sin resultados</td></tr>}
              </tbody>
            </table></div>
          )}
      </div>
      <p className="foot">{shown.length} de {rows.length} registros</p>
    </main>
  );
}
