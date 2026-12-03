import { student } from './interfaces/student.interface';
export declare class StudentsService {
    private readonly students;
    findAll(): student[];
    findById(id: number): student;
    findByDocumento(documento: string): student[];
    FindActive(): student[];
    validateEnrollment(matricula: string): {
        matricula: string;
        estado: "ACTIVO" | "INACTIVO" | "GRADUADO";
        valido: boolean;
    };
    findGraduatedById(id: number): student;
    findByCareer(carrera: string): student[];
    findGraduates(): student[];
    findByMinimumAverage(minimumAverage: number): student[];
    findBySemester(semestre: number): student[];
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
}
