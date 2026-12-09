import { StudentsService } from './students.service';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    findAll(): Promise<import("./interfaces/student.interface").student[]>;
    FindActive(): Promise<import("./interfaces/student.interface").student[]>;
    findByDocumento(documento: string): Promise<import("./interfaces/student.interface").student | null>;
    validateEnrollment(matricula: string): Promise<{
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    }>;
    findGraduatedById(id: number): Promise<import("./interfaces/student.interface").student>;
    findBySemester(semestre: number): Promise<import("./interfaces/student.interface").student[]>;
    findByCareer(carrera: string): Promise<import("./interfaces/student.interface").student[]>;
    findGraduates(): Promise<import("./interfaces/student.interface").student[]>;
    findByMinimumAverage(minimumAverage: number): Promise<import("./interfaces/student.interface").student[]>;
    getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }>;
    findById(id: number): Promise<import("./interfaces/student.interface").student>;
}
