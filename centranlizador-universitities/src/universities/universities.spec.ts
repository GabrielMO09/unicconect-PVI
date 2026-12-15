import { of, throwError } from 'rxjs';
import { NotFoundException, BadGatewayException } from '@nestjs/common';
import { UniversityAAdapter } from './adapter/university-a-adapter';
import { UniversityBAdapter } from './adapter/university-b-adapter';
import { UniversityCAdapter } from './adapter/university-c-adapter';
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

const c = {
  RecordId: 1, RegistrationNumber: 'UC-2026-001', NationalId: '9876543SC', GivenName: 'Alejandro',
  FamilyName: 'Mendoza', DegreeProgram: 'Computer Science', AcademicTerm: 5, GradePointAverage: 3.6, EnrollmentStatus: 'E',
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

  it('C produce AcademicRecord con promedio en 0-100', async () => {
    const [r] = await new UniversityCAdapter(http([c]), config).findAll();
    expect(r).toEqual({
      universityId: 'C', enroment: 'UC-2026-001', document: '9876543SC', fullName: 'Alejandro Mendoza',
      program: 'Computer Science', semester: '5', academicYear: null, average: 90, status: 'active',
    });
  });

  it.each([[0, 0], [3.6, 90], [4, 100]])('C: GPA %p -> %p', async (gpa, avg) => {
    const [r] = await new UniversityCAdapter(http([{ ...c, GradePointAverage: gpa }]), config).findAll();
    expect(r.average).toBe(avg);
  });

  it.each([['E', 'active'], ['W', 'inactive'], ['G', 'graduated']])('C: estado %s -> %s', async (st, expected) => {
    const [r] = await new UniversityCAdapter(http([{ ...c, EnrollmentStatus: st }]), config).findAll();
    expect(r.status).toBe(expected);
  });

  it('C: JSON inválido es error 502', async () => {
    for (const bad of [{ ...c, EnrollmentStatus: 'X' }, { ...c, GradePointAverage: 4.5 }, { ...c, GradePointAverage: null }, { ...c, RegistrationNumber: undefined }, 'x'])
      await expect(new UniversityCAdapter(http([bad]), config).findAll()).rejects.toThrow(BadGatewayException);
    await expect(new UniversityCAdapter(http({ no: 'array' }), config).findAll()).rejects.toThrow(BadGatewayException);
  });

  it('C: 404 de matrícula es null, API caída es 502', async () => {
    const nf = { get: () => throwError(() => ({ response: { status: 404 } })) } as never;
    expect(await new UniversityCAdapter(nf, config).findByEnrolment('x/y')).toBeNull();
    const down = { get: () => throwError(() => new Error('down')) } as never;
    await expect(new UniversityCAdapter(down, config).findByEnrolment('x')).rejects.toThrow(BadGatewayException);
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
    new UniversityCAdapter(http([c]), config),
  ]);

  it('consolida A, B y C', async () => expect(await svc.findAll()).toHaveLength(3));
  it('busca por matrícula', async () => expect((await svc.findOne('b', 'B-001')).universityId).toBe('B'));
  it('inexistente es 404', async () => {
    await expect(svc.findOne('A', 'nope')).rejects.toThrow(NotFoundException);
  });
});
