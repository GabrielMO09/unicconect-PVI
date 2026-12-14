import { Injectable, BadGatewayException, GatewayTimeoutException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { AcademicRecord } from '../interface/academic-record.interface';
import type { UniversityProvider } from '../interface/university-provider.interface';

// Respuesta real de GET /students de Universidad B (gpa en escala 0-20, sin email).
interface StudentB {
  student_code: string;
  identity_number: string;
  first_name: string;
  last_name: string;
  program: string;
  academic_level: number;
  gpa: number;
  academic_status: number;
}

// Confirmado en el modelo Student de B: 0 inactivo, 1 activo, 2 graduado.
const STATUS: Record<number, AcademicRecord['status']> = {
  0: 'inactive',
  1: 'active',
  2: 'graduated',
};

@Injectable()
export class UniversityBAdapter implements UniversityProvider {
  readonly universityId = 'B';
  private readonly url: string;

  constructor(
    private readonly http: HttpService,
    config: ConfigService,
  ) {
    this.url = config.getOrThrow<string>('UNIVERSITY_B_URL');
  }

  async findAll(): Promise<AcademicRecord[]> {
    let data: unknown;
    try {
      ({ data } = await firstValueFrom(this.http.get<unknown>(`${this.url}/students`)));
    } catch (e) {
      const timeout = (e as { code?: string }).code === 'ECONNABORTED';
      throw timeout
        ? new GatewayTimeoutException('Universidad B no respondió a tiempo')
        : new BadGatewayException('Universidad B no está disponible');
    }
    if (!Array.isArray(data)) throw new BadGatewayException('Universidad B devolvió un formato inesperado');
    return data.map((s) => this.toAcademicRecord(s as StudentB));
  }

  async findByEnrolment(enrolment: string): Promise<AcademicRecord | null> {
    return (await this.findAll()).find((r) => r.enroment === enrolment) ?? null;
  }

  private toAcademicRecord(s: StudentB): AcademicRecord {
    const status = STATUS[s.academic_status];
    if (!status || !Number.isFinite(s.gpa) || !s.student_code) {
      throw new BadGatewayException('Universidad B devolvió un estudiante inválido');
    }
    return {
      universityId: this.universityId,
      enroment: s.student_code,
      document: s.identity_number,
      fullName: `${s.first_name} ${s.last_name}`,
      program: s.program,
      semester: String(s.academic_level), // nivel 1-12 equivale al semestre de A
      academicYear: null, // B tampoco registra año académico
      average: Math.round(s.gpa * 5 * 100) / 100, // 0-20 -> 0-100 (escala de A)
      status,
    };
  }
}
