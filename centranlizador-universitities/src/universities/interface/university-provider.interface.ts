import type { AcademicRecord } from './academic-record.interface';

export const UNIVERSITY_PROVIDERS = Symbol('UNIVERSITY_PROVIDERS');

// Target del patrón Adapter: lo que el centralizador espera de cualquier universidad.
export interface UniversityProvider {
  readonly universityId: string; // 'A' | 'B' | 'C'
  findAll(): Promise<AcademicRecord[]>;
  findByEnrolment(enrolment: string): Promise<AcademicRecord | null>;
}
