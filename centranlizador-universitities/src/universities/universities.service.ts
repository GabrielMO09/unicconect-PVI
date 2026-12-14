import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UNIVERSITY_PROVIDERS } from './interface/university-provider.interface';
import type { UniversityProvider } from './interface/university-provider.interface';
import type { AcademicRecord } from './interface/academic-record.interface';

// Client del patrón: solo conoce el contrato UniversityProvider.
@Injectable()
export class UniversitiesService {
  constructor(
    @Inject(UNIVERSITY_PROVIDERS) private readonly providers: UniversityProvider[],
  ) {}

  // Si un proveedor falla, la excepción 502/504 se propaga: no se devuelve una lista parcial.
  async findAll(): Promise<AcademicRecord[]> {
    return (await Promise.all(this.providers.map((p) => p.findAll()))).flat();
  }

  findByUniversity(university: string): Promise<AcademicRecord[]> {
    return this.provider(university).findAll();
  }

  async findOne(university: string, enrolment: string): Promise<AcademicRecord> {
    const record = await this.provider(university).findByEnrolment(enrolment);
    if (!record) throw new NotFoundException(`Estudiante ${enrolment} no existe en la universidad ${university}`);
    return record;
  }

  private provider(university: string): UniversityProvider {
    const found = this.providers.find((p) => p.universityId === university.toUpperCase());
    if (!found) throw new NotFoundException(`Universidad ${university} no existe`);
    return found;
  }
}
