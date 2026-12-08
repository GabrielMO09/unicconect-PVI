import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, MoreThanOrEqual } from 'typeorm';

import { StudentEntity } from './entities/students.entity';

@Injectable()
export class StudentsService {

    constructor(
        @InjectRepository(StudentEntity)
        private readonly repository: Repository<StudentEntity>
    ) {}

    // Listar todos los estudiantes
    findAll(): Promise<StudentEntity[]> {
        return this.repository.find();
    }

    // Buscar estudiante por ID
    async findById(id: number): Promise<StudentEntity> {
        const student = await this.repository.findOneBy({ id });

        if (!student) {
            throw new NotFoundException(
                `Estudiante con id ${id} no encontrado`
            );
        }

        return student;
    }

    // Buscar estudiantes por documento
    findByDocumento(documento: string) {
        return this.repository.findBy({ documento });
    }

    // Listar estudiantes activos
    FindActive() {
        return this.repository.findBy({ estado: 'ACTIVO' });
    }

    // Validar matricula
    async validateEnrollment(matricula: string) {
        const student = await this.repository.findOneBy({ matricula });

        if (!student) {
            throw new NotFoundException('Matricula no existe');
        }

        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO',
        };
    }

    // Buscar estudiantes por semestre
    findBySemester(semestre: number) {
        return this.repository.findBy({ semestre });
    }

    // Buscar estudiantes por carrera
    findByCareer(carrera: string) {
        return this.repository.findBy({
            carrera: ILike(carrera.trim())
        });
    }

    // Buscar estudiante graduado por ID
    async findGraduatedById(id: number) {
        const student = await this.findById(id);

        if (student.estado !== 'GRADUADO') {
            throw new NotFoundException(
                `Estudiante con id ${id} no es graduado`
            );
        }

        return student;
    }

    // Listar estudiantes graduados
    findGraduates() {
        return this.repository.findBy({
            estado: 'GRADUADO'
        });
    }

    // Buscar estudiantes por promedio mínimo
    findByMinimumAverage(minimumAverage: number) {
        return this.repository.findBy({
            promedio: MoreThanOrEqual(minimumAverage)
        });
    }

    // Generar estadsticas académicas
    async getAcademicStatistics() {

        const totalEstudiantes = await this.repository.count();

        const totalGraduados = await this.repository.countBy({
            estado: 'GRADUADO'
        });

        const promedioGeneral = await this.repository.average(
            'promedio'
        );

        const estados = await this.repository
            .createQueryBuilder('student')
            .select('student.estado', 'estado')
            .addSelect('COUNT(*)', 'total')
            .groupBy('student.estado')
            .getRawMany();

        const carreras = await this.repository
            .createQueryBuilder('student')
            .select('student.carrera', 'carrera')
            .addSelect('COUNT(*)', 'totalEstudiantes')
            .addSelect('AVG(student.promedio)', 'promedioGeneral')
            .groupBy('student.carrera')
            .getRawMany();

        return {
            totalEstudiantes,
            totalGraduados,
            promedioGeneral: Number(
                (promedioGeneral ?? 0).toFixed(2)
            ),

            estudiantesPorEstado: Object.fromEntries(
                estados.map(item => [
                    item.estado,
                    Number(item.total)
                ])
            ),

            estudiantesPorCarrera: Object.fromEntries(
                carreras.map(item => [
                    item.carrera,
                    {
                        totalEstudiantes: Number(item.totalEstudiantes),
                        promedioGeneral: Number(
                            Number(item.promedioGeneral).toFixed(2)
                        )
                    }
                ])
            )
        };
    }
}
























// import { student } from './interfaces/student.interface';
// import { STUDENTS} from './data/students.data';

// @Injectable()
// export class StudentsService {
//     private readonly students: student[] = STUDENTS;

//         findAll(): student[] { // Retorna todos los estudiantes
//         return this.students;
//         }
//         findById(id: number): student { // Retorna un estudiante por su id
//         const student = this.students.find(
//             (item) => item.id === id,
//         );  
//         if (!student) {
//             throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
//         }
//         return student;
//     }
//     findByDocumento(documento: string): student[] { // Retorna un estudiante por su documento

//        return this.students.filter(
//             (item) => item.documento === documento
//         );
//     }
//     FindActive(): student[] { // Retorna todos los estudiantes activos
//         return this.students.filter(
//             (item) => item.estado === 'ACTIVO'
//         );
//     }
//     validateEnrollment(matricula: string) { // Retorna un objeto con la matricula, estado y si es valido o no
//         const student = this.students.find(
//             (item) => item.matricula === matricula,
//         );
//         if (!student) {
//             throw new NotFoundException(`Estudiante con matricula ${matricula} no encontrado`);
//         }
//         return {
//             matricula: student.matricula,
//             estado: student.estado,
//             valido: student.estado === 'ACTIVO',
//         };
//     }
// // Buscar estudiantes por semestre
// findBySemester(semestre: number): student[] {
//     return this.students.filter(
//         (item) => item.semestre === semestre
//     );
//     }
// // Buscar estudiantes por carrera
// findByCareer(carrera: string): student[] {
//         const normalizedCareer = carrera.trim().toLowerCase();
//         return this.students.filter(
//             (item) => item.carrera.toLowerCase() === normalizedCareer,
//         );
//     }
// // Listar estudiantes Graduados
//     findGraduatedById(id: number): student {
//         const foundStudent = this.findById(id);
//         if (foundStudent.estado !== 'GRADUADO') {
//             throw new NotFoundException(`Estudiante con id ${id} no es graduado`);
//         }
//         return foundStudent;
//     }
//     findGraduates(): student[] {
//         return this.students.filter((item) => item.estado === 'GRADUADO');
//     }
// // Consultar estudiantes con promedio igual o superior al solicitado
//  findByMinimumAverage(minimumAverage: number): student[] {
//         return this.students.filter((item) => item.promedio >= minimumAverage);
//     }
// // Generar estadistica academica
// getAcademicStatistics() {
//         const careerStatistics = this.students.reduce<
//             Record<string, { totalEstudiantes: number; sumaPromedios: number }>
//         >((statistics, item) => {
//             const career = statistics[item.carrera] ?? {
//                 totalEstudiantes: 0,
//                 sumaPromedios: 0,
//             };
//             career.totalEstudiantes += 1;
//             career.sumaPromedios += item.promedio;
//             statistics[item.carrera] = career;
//             return statistics;
//         }, {});

//         const estudiantesPorEstado = this.students.reduce<Record<string, number>>(
//             (statistics, item) => {
//                 statistics[item.estado] = (statistics[item.estado] ?? 0) + 1;
//                 return statistics;
//             },
//             {},
//         );

//         const promedioGeneral = this.students.length
//             ? this.students.reduce((total, item) => total + item.promedio, 0) /
//               this.students.length
//             : 0;

//         return {
//             totalEstudiantes: this.students.length,
//             totalGraduados: estudiantesPorEstado.GRADUADO ?? 0,
//             promedioGeneral: Number(promedioGeneral.toFixed(2)),
//             estudiantesPorEstado,
//             estudiantesPorCarrera: Object.fromEntries(
//                 Object.entries(careerStatistics).map(([carrera, statistics]) => [
//                     carrera,
//                     {
//                         totalEstudiantes: statistics.totalEstudiantes,
//                         promedioGeneral: Number(
//                             (
//                                 statistics.sumaPromedios /
//                                 statistics.totalEstudiantes
//                             ).toFixed(2),
//                         ),
//                     },
//                 ]),
//             ),
//         };
//     }
    

    

    

   
    

