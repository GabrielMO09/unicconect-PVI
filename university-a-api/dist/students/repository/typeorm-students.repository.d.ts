import { Repository } from 'typeorm';
import { StudentEntity } from '../entities/students.entity';
import { StudentsRepository } from './student.repository.interface';
export declare class TypeOrmStudentRepository implements StudentsRepository {
    private readonly repository;
    constructor(repository: Repository<StudentEntity>);
    findAll(): Promise<StudentEntity[]>;
    findById(id: number): Promise<StudentEntity | null>;
    FindActive(): Promise<StudentEntity[]>;
    findByDocumento(documento: string): Promise<StudentEntity | null>;
    findByEnrollment(matricula: string): Promise<StudentEntity | null>;
    validateEnrollment(matricula: string): Promise<boolean>;
    findGraduatedById(id: number): Promise<StudentEntity | null>;
    findBySemester(semestre: number): Promise<StudentEntity[]>;
    findByCareer(carrera: string): Promise<StudentEntity[]>;
    findGraduates(): Promise<StudentEntity[]>;
    findByMinimumAverage(promedio: number): Promise<StudentEntity[]>;
    getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }>;
}
