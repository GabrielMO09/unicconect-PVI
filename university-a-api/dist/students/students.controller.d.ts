import { StudentsService } from './students.service';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    findAll(): import("./interfaces/student.interface").student[];
    FindActive(): import("./interfaces/student.interface").student[];
    findByDocumento(documento: string): import("./interfaces/student.interface").student[];
    validateEnrollment(matricula: string): {
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    };
    findGraduatedById(id: number): import("./interfaces/student.interface").student;
    findByCareer(carrera: string): import("./interfaces/student.interface").student[];
    findGraduates(): import("./interfaces/student.interface").student[];
    findByMinimumAverage(minimumAverage: number): import("./interfaces/student.interface").student[];
    getAcademicStatistics(): {
        totalEstudiantes: number;
        totalGraduados: number;
        promedioGeneral: number;
        estudiantesPorEstado: Record<string, number>;
        estudiantesPorCarrera: {
            [k: string]: {
                totalEstudiantes: number;
                promedioGeneral: number;
            };
        };
    };
    findById(id: number): import("./interfaces/student.interface").student;
    findBySemester(semestre: number): import("./interfaces/student.interface").student[];
}
