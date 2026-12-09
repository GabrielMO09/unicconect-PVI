import { student } from '../interfaces/student.interface';
import { StudentsRepository } from './student.repository.interface';
export declare class MemoryStudentRepository implements StudentsRepository {
    private readonly students;
    findAll(): Promise<student[]>;
    findByEnrollment(matricula: string): Promise<student | null>;
    findById(id: number): Promise<student | null>;
    FindActive(): Promise<student[]>;
    findByDocumento(documento: string): Promise<student | null>;
    validateEnrollment(matricula: string): Promise<boolean>;
    findGraduatedById(id: number): Promise<student | null>;
    findBySemester(semestre: number): Promise<student[]>;
    findByCareer(carrera: string): Promise<student[]>;
    findGraduates(): Promise<student[]>;
    findByMinimumAverage(promedio: number): Promise<student[]>;
    getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }>;
}
