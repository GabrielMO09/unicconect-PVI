import type { StudentsRepository } from './repository/student.repository.interface';
import type { student } from './interfaces/student.interface';
import type { CreateStudentDto } from './dto/create-student.dto';
import type { UpdateStudentDto } from './dto/update-student.dto';
export declare class StudentsService {
    private readonly repository;
    constructor(repository: StudentsRepository);
    create(data: CreateStudentDto): Promise<student>;
    update(id: number, data: UpdateStudentDto): Promise<student>;
    delete(id: number): Promise<void>;
    private assertUnique;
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
