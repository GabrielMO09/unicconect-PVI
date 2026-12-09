import type { StudentsRepository } from './repository/student.repository.interface';
import type { student } from './interfaces/student.interface';
export declare class StudentsService {
    private readonly repository;
    constructor(repository: StudentsRepository);
    findAll(): Promise<student[]>;
    findById(id: number): Promise<student>;
    findByDocumento(documento: string): Promise<student | null>;
    FindActive(): Promise<student[]>;
    validateEnrollment(matricula: string): Promise<{
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    }>;
    findBySemester(semestre: number): Promise<student[]>;
    findByCareer(carrera: string): Promise<student[]>;
    findGraduatedById(id: number): Promise<student>;
    findGraduates(): Promise<student[]>;
    findByMinimumAverage(minimumAverage: number): Promise<student[]>;
    getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }>;
}
