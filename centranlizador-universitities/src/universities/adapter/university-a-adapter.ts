import { Injectable, BadGatewayException, GatewayTimeoutException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { AcademicRecord } from '../interface/academic-record.interface';
import type { UniversityProvider } from '../interface/university-provider.interface';

// Respuesta real de GET /students de Universidad A (promedio en escala 0-100).
interface StudentA {
  nombres: string;
  apellidos: string;
  matricula: string;
  carrera: string;
  semestre: number;
  promedio: number;
  documento: string;
  email: string;
  estado: string;
}

const STATUS: Record<string, AcademicRecord['status']> = {
  ACTIVO: 'active',
  INACTIVO: 'inactive',
  GRADUADO: 'graduated',
};

@Injectable()
export class UniversityAAdapter implements UniversityProvider {
  readonly universityId = 'A';
  private readonly url: string;

  constructor(
    private readonly http: HttpService,
    config: ConfigService,
  ) {
    this.url = config.getOrThrow<string>('UNIVERSITY_A_URL');
  }

  async findAll(): Promise<AcademicRecord[]> {
    let data: unknown;
    try {
      ({ data } = await firstValueFrom(this.http.get<unknown>(`${this.url}/students`)));
    } catch (e) {
      const timeout = (e as { code?: string }).code === 'ECONNABORTED';
      throw timeout
        ? new GatewayTimeoutException('Universidad A no respondió a tiempo')
        : new BadGatewayException('Universidad A no está disponible');
    }
    if (!Array.isArray(data)) throw new BadGatewayException('Universidad A devolvió un formato inesperado');
    return data.map((s) => this.toAcademicRecord(s as StudentA));
  }

  // A no expone búsqueda completa por matrícula (solo por id); se filtra el listado.
  async findByEnrolment(enrolment: string): Promise<AcademicRecord | null> {
    return (await this.findAll()).find((r) => r.enroment === enrolment) ?? null;
  }

  private toAcademicRecord(s: StudentA): AcademicRecord {
    const status = STATUS[s.estado];
    if (!status || !Number.isFinite(s.promedio) || !s.matricula) {
      throw new BadGatewayException('Universidad A devolvió un estudiante inválido');
    }
    return {
      universityId: this.universityId,
      enroment: s.matricula,
      document: s.documento,
      fullName: `${s.nombres} ${s.apellidos}`,
      program: s.carrera,
      semester: String(s.semestre), // semestre 1-12
      academicYear: null, // A no registra año académico; no se inventa
      average: s.promedio, // escala común del consolidado: 0-100
      status,
    };
  }
}
