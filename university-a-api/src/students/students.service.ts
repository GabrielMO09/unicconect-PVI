import { Injectable, NotFoundException } from '@nestjs/common';
import { student } from './interfaces/student.interface';
import { STUDENTS} from './data/students.data';

@Injectable()
export class StudentsService {
    private readonly students: student[] = STUDENTS;

        findAll(): student[] { // Retorna todos los estudiantes
        return this.students;
        }
        findById(id: number): student { // Retorna un estudiante por su id
        const student = this.students.find(
            (item) => item.id === id,
        );  
        if (!student) {
            throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return student;
    }
    findByDocumento(documento: string): student[] { // Retorna un estudiante por su documento

       return this.students.filter(
            (item) => item.documento === documento
        );
    }
    FindActive(): student[] { // Retorna todos los estudiantes activos
        return this.students.filter(
            (item) => item.estado === 'ACTIVO'
        );
    }
    validateEnrollment(matricula: string) { // Retorna un objeto con la matricula, estado y si es valido o no
        const student = this.students.find(
            (item) => item.matricula === matricula,
        );
        if (!student) {
            throw new NotFoundException(`Estudiante con matricula ${matricula} no encontrado`);
        }
        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO',
        };
    }
// Buscar estudiantes por semestre
findBySemester(semestre: number): student[] {
    return this.students.filter(
        (item) => item.semestre === semestre
    );
    }
// Buscar estudiantes por carrera
findByCareer(carrera: string): student[] {
        const normalizedCareer = carrera.trim().toLowerCase();
        return this.students.filter(
            (item) => item.carrera.toLowerCase() === normalizedCareer,
        );
    }
// Listar estudiantes Graduados
    findGraduatedById(id: number): student {
        const foundStudent = this.findById(id);
        if (foundStudent.estado !== 'GRADUADO') {
            throw new NotFoundException(`Estudiante con id ${id} no es graduado`);
        }
        return foundStudent;
    }
    findGraduates(): student[] {
        return this.students.filter((item) => item.estado === 'GRADUADO');
    }
// Consultar estudiantes con promedio igual o superior al solicitado
 findByMinimumAverage(minimumAverage: number): student[] {
        return this.students.filter((item) => item.promedio >= minimumAverage);
    }
// Generar estadistica academica
getAcademicStatistics() {
        const careerStatistics = this.students.reduce<
            Record<string, { totalEstudiantes: number; sumaPromedios: number }>
        >((statistics, item) => {
            const career = statistics[item.carrera] ?? {
                totalEstudiantes: 0,
                sumaPromedios: 0,
            };
            career.totalEstudiantes += 1;
            career.sumaPromedios += item.promedio;
            statistics[item.carrera] = career;
            return statistics;
        }, {});

        const estudiantesPorEstado = this.students.reduce<Record<string, number>>(
            (statistics, item) => {
                statistics[item.estado] = (statistics[item.estado] ?? 0) + 1;
                return statistics;
            },
            {},
        );

        const promedioGeneral = this.students.length
            ? this.students.reduce((total, item) => total + item.promedio, 0) /
              this.students.length
            : 0;

        return {
            totalEstudiantes: this.students.length,
            totalGraduados: estudiantesPorEstado.GRADUADO ?? 0,
            promedioGeneral: Number(promedioGeneral.toFixed(2)),
            estudiantesPorEstado,
            estudiantesPorCarrera: Object.fromEntries(
                Object.entries(careerStatistics).map(([carrera, statistics]) => [
                    carrera,
                    {
                        totalEstudiantes: statistics.totalEstudiantes,
                        promedioGeneral: Number(
                            (
                                statistics.sumaPromedios /
                                statistics.totalEstudiantes
                            ).toFixed(2),
                        ),
                    },
                ]),
            ),
        };
    }
    

    

    

   
    

    
}
