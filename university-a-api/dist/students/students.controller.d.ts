import { StudentsService } from './students.service';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    findAll(): Promise<import("./entities/students.entity").StudentEntity[]>;
    FindActive(): Promise<import("./entities/students.entity").StudentEntity[]>;
    findByDocumento(documento: string): Promise<import("./entities/students.entity").StudentEntity[]>;
    validateEnrollment(matricula: string): Promise<{
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    }>;
    findGraduatedById(id: number): Promise<import("./entities/students.entity").StudentEntity>;
    findBySemester(semestre: number): Promise<import("./entities/students.entity").StudentEntity[]>;
    findByCareer(carrera: string): Promise<import("./entities/students.entity").StudentEntity[]>;
    findGraduates(): Promise<import("./entities/students.entity").StudentEntity[]>;
    findByMinimumAverage(minimumAverage: number): Promise<import("./entities/students.entity").StudentEntity[]>;
    getAcademicStatistics(): Promise<{
        totalEstudiantes: number;
        totalGraduados: number;
        promedioGeneral: number;
        estudiantesPorEstado: any;
        estudiantesPorCarrera: any;
    }>;
    findById(id: number): Promise<import("./entities/students.entity").StudentEntity>;
}
