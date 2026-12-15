import { Injectable, BadGatewayException, GatewayTimeoutException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { AcademicRecord } from '../interface/academic-record.interface';
import type { UniversityProvider } from '../interface/university-provider.interface';

// Respuesta real de GET /learners de Universidad C (GPA en escala 0-4, PascalCase).
interface StudentC {
  RegistrationNumber: string;
  NationalId: string;
  GivenName: string;
  FamilyName: string;
  DegreeProgram: string;
  AcademicTerm: number;
  GradePointAverage: number;
  EnrollmentStatus: string;
}

const STATUS: Record<string, AcademicRecord['status']> = {
  E: 'active',
  W: 'inactive',
  G: 'graduated',
};

@Injectable()
export class UniversityCAdapter implements UniversityProvider {
  readonly universityId = 'C';
  private readonly url: string;

  constructor(
    private readonly http: HttpService,
    config: ConfigService,
  ) {
    this.url = config.getOrThrow<string>('UNIVERSITY_C_URL');
  }

  async findAll(): Promise<AcademicRecord[]> {
    const data = await this.get('/learners');
    if (!Array.isArray(data)) throw new BadGatewayException('Universidad C devolvió un formato inesperado');
    return data.map((s) => this.toAcademicRecord(s));
  }

  async findByEnrolment(enrolment: string): Promise<AcademicRecord | null> {
    const data = await this.get(`/learners/registration/${encodeURIComponent(enrolment)}`, true);
    return data === null ? null : this.toAcademicRecord(data);
  }

  private async get(path: string, nullOn404 = false): Promise<unknown> {
    try {
      return (await firstValueFrom(this.http.get<unknown>(`${this.url}${path}`))).data;
    } catch (e) {
      const err = e as { code?: string; response?: { status?: number } };
      if (nullOn404 && err.response?.status === 404) return null;
      throw err.code === 'ECONNABORTED'
        ? new GatewayTimeoutException('Universidad C no respondió a tiempo')
        : new BadGatewayException('Universidad C no está disponible');
    }
  }

  // Valida la forma completa en runtime: el JSON externo no es de fiar solo por su interfaz.
  private toAcademicRecord(raw: unknown): AcademicRecord {
    const s = raw as Partial<StudentC> | null;
    const str = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
    const status = s && typeof s.EnrollmentStatus === 'string' ? STATUS[s.EnrollmentStatus] : undefined;
    if (
      !s || !status || !str(s.RegistrationNumber) || !str(s.NationalId) || !str(s.GivenName) ||
      !str(s.FamilyName) || !str(s.DegreeProgram) || !Number.isInteger(s.AcademicTerm) ||
      typeof s.GradePointAverage !== 'number' || !Number.isFinite(s.GradePointAverage) ||
      s.GradePointAverage < 0 || s.GradePointAverage > 4
    ) {
      throw new BadGatewayException('Universidad C devolvió un estudiante inválido');
    }
    return {
      universityId: this.universityId,
      enroment: s.RegistrationNumber,
      document: s.NationalId,
      fullName: `${s.GivenName.trim()} ${s.FamilyName.trim()}`,
      program: s.DegreeProgram,
      semester: String(s.AcademicTerm),
      academicYear: null, // C tampoco registra año académico
      average: Math.round(s.GradePointAverage * 2500) / 100, // 0-4 -> 0-100 (escala de A)
      status,
    };
  }
}
