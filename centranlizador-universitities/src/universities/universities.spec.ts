import { of, throwError } from 'rxjs';
import { NotFoundException, BadGatewayException } from '@nestjs/common';
import { UniversityAAdapter } from './adapter/university-a-adapter';
import { UniversityBAdapter } from './adapter/university-b-adapter';
import { UniversitiesService } from './universities.service';

const config = { getOrThrow: () => 'http://x/api' } as never;
const http = (data: unknown) => ({ get: () => of({ data }) }) as never;

const a = {
  nombres: 'Carlos', apellidos: 'Vargas', matricula: 'MAT-2026-001', carrera: 'Sistemas',
  semestre: 6, promedio: 89.5, documento: '00123', email: 'c@x.com', estado: 'ACTIVO',
};
const b = {
  student_code: 'B-001', identity_number: '00456', first_name: 'Ana', last_name: 'Paz',
  program: 'Law', academic_level: 1, gpa: 15.5, academic_status: 2,
};

describe('adaptadores', () => {
  it('A produce AcademicRecord', async () => {
    const [r] = await new UniversityAAdapter(http([a]), config).findAll();
    expect(r).toEqual({
      universityId: 'A', enroment: 'MAT-2026-001', document: '00123', fullName: 'Carlos Vargas',
      program: 'Sistemas', semester: '6', academicYear: null, average: 89.5, status: 'active',
    });
  });

  it('B produce AcademicRecord con promedio en 0-100', async () => {
    const [r] = await new UniversityBAdapter(http([b]), config).findAll();
    expect(r).toMatchObject({ universityId: 'B', semester: '1', average: 77.5, status: 'graduated', document: '00456' });
  });

  it('estado desconocido es error 502', async () => {
    await expect(new UniversityAAdapter(http([{ ...a, estado: 'X' }]), config).findAll()).rejects.toThrow(BadGatewayException);
  });

  it('API caída es error 502', async () => {
    const down = { get: () => throwError(() => new Error('down')) } as never;
    await expect(new UniversityBAdapter(down, config).findAll()).rejects.toThrow(BadGatewayException);
  });
});

describe('UniversitiesService', () => {
  const svc = new UniversitiesService([
    new UniversityAAdapter(http([a]), config),
    new UniversityBAdapter(http([b]), config),
  ]);

  it('consolida A y B', async () => expect(await svc.findAll()).toHaveLength(2));
  it('busca por matrícula', async () => expect((await svc.findOne('b', 'B-001')).universityId).toBe('B'));
  it('inexistente es 404', async () => {
    await expect(svc.findOne('A', 'nope')).rejects.toThrow(NotFoundException);
  });
});
