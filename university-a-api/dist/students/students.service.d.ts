import { Repository } from 'typeorm';
import { StudentEntity } from './entities/students.entity';
export declare class StudentsService {
    private readonly repository;
    constructor(repository: Repository<StudentEntity>);
    findAll(): Promise<StudentEntity[]>;
    findById(id: number): Promise<StudentEntity>;
    findByDocumento(documento: string): Promise<StudentEntity[]>;
    FindActive(): Promise<StudentEntity[]>;
    validateEnrollment(matricula: string): Promise<{
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    }>;
    findBySemester(semestre: number): Promise<StudentEntity[]>;
    findByCareer(carrera: string): Promise<StudentEntity[]>;
    findGraduatedById(id: number): Promise<StudentEntity>;
    findGraduates(): Promise<StudentEntity[]>;
    findByMinimumAverage(minimumAverage: number): Promise<StudentEntity[]>;
    getAcademicStatistics(): Promise<{
        totalEstudiantes: number;
        totalGraduados: number;
        promedioGeneral: number;
        estudiantesPorEstado: any;
        estudiantesPorCarrera: any;
    }>;
}
