"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const students_entity_1 = require("./entities/students.entity");
let StudentsService = class StudentsService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    findAll() {
        return this.repository.find();
    }
    async findById(id) {
        const student = await this.repository.findOneBy({ id });
        if (!student) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return student;
    }
    findByDocumento(documento) {
        return this.repository.findBy({ documento });
    }
    FindActive() {
        return this.repository.findBy({ estado: 'ACTIVO' });
    }
    async validateEnrollment(matricula) {
        const student = await this.repository.findOneBy({ matricula });
        if (!student) {
            throw new common_1.NotFoundException('Matricula no existe');
        }
        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO',
        };
    }
    findBySemester(semestre) {
        return this.repository.findBy({ semestre });
    }
    findByCareer(carrera) {
        return this.repository.findBy({
            carrera: (0, typeorm_2.ILike)(carrera.trim())
        });
    }
    async findGraduatedById(id) {
        const student = await this.findById(id);
        if (student.estado !== 'GRADUADO') {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no es graduado`);
        }
        return student;
    }
    findGraduates() {
        return this.repository.findBy({
            estado: 'GRADUADO'
        });
    }
    findByMinimumAverage(minimumAverage) {
        return this.repository.findBy({
            promedio: (0, typeorm_2.MoreThanOrEqual)(minimumAverage)
        });
    }
    async getAcademicStatistics() {
        const totalEstudiantes = await this.repository.count();
        const totalGraduados = await this.repository.countBy({
            estado: 'GRADUADO'
        });
        const promedioGeneral = await this.repository.average('promedio');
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
            promedioGeneral: Number((promedioGeneral ?? 0).toFixed(2)),
            estudiantesPorEstado: Object.fromEntries(estados.map(item => [
                item.estado,
                Number(item.total)
            ])),
            estudiantesPorCarrera: Object.fromEntries(carreras.map(item => [
                item.carrera,
                {
                    totalEstudiantes: Number(item.totalEstudiantes),
                    promedioGeneral: Number(Number(item.promedioGeneral).toFixed(2))
                }
            ]))
        };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(students_entity_1.StudentEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StudentsService);
//# sourceMappingURL=students.service.js.map