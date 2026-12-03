"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const students_data_1 = require("./data/students.data");
let StudentsService = class StudentsService {
    students = students_data_1.STUDENTS;
    findAll() {
        return this.students;
    }
    findById(id) {
        const student = this.students.find((item) => item.id === id);
        if (!student) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return student;
    }
    findByDocumento(documento) {
        return this.students.filter((item) => item.documento === documento);
    }
    FindActive() {
        return this.students.filter((item) => item.estado === 'ACTIVO');
    }
    validateEnrollment(matricula) {
        const student = this.students.find((item) => item.matricula === matricula);
        if (!student) {
            throw new common_1.NotFoundException(`Estudiante con matricula ${matricula} no encontrado`);
        }
        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO',
        };
    }
    findGraduatedById(id) {
        const foundStudent = this.findById(id);
        if (foundStudent.estado !== 'GRADUADO') {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no es graduado`);
        }
        return foundStudent;
    }
    findByCareer(carrera) {
        const normalizedCareer = carrera.trim().toLowerCase();
        return this.students.filter((item) => item.carrera.toLowerCase() === normalizedCareer);
    }
    findGraduates() {
        return this.students.filter((item) => item.estado === 'GRADUADO');
    }
    findByMinimumAverage(minimumAverage) {
        return this.students.filter((item) => item.promedio >= minimumAverage);
    }
    findBySemester(semestre) {
        return this.students.filter((item) => item.semestre === semestre);
    }
    getAcademicStatistics() {
        const careerStatistics = this.students.reduce((statistics, item) => {
            const career = statistics[item.carrera] ?? {
                totalEstudiantes: 0,
                sumaPromedios: 0,
            };
            career.totalEstudiantes += 1;
            career.sumaPromedios += item.promedio;
            statistics[item.carrera] = career;
            return statistics;
        }, {});
        const estudiantesPorEstado = this.students.reduce((statistics, item) => {
            statistics[item.estado] = (statistics[item.estado] ?? 0) + 1;
            return statistics;
        }, {});
        const promedioGeneral = this.students.length
            ? this.students.reduce((total, item) => total + item.promedio, 0) /
                this.students.length
            : 0;
        return {
            totalEstudiantes: this.students.length,
            totalGraduados: estudiantesPorEstado.GRADUADO ?? 0,
            promedioGeneral: Number(promedioGeneral.toFixed(2)),
            estudiantesPorEstado,
            estudiantesPorCarrera: Object.fromEntries(Object.entries(careerStatistics).map(([carrera, statistics]) => [
                carrera,
                {
                    totalEstudiantes: statistics.totalEstudiantes,
                    promedioGeneral: Number((statistics.sumaPromedios /
                        statistics.totalEstudiantes).toFixed(2)),
                },
            ])),
        };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)()
], StudentsService);
//# sourceMappingURL=students.service.js.map