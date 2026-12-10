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
const student_repository_interface_1 = require("./repository/student.repository.interface");
let StudentsService = class StudentsService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async create(data) {
        await this.assertUnique(data);
        return this.repository.create(data);
    }
    async update(id, data) {
        await this.findById(id);
        const changes = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
        await this.assertUnique(changes, id);
        const updated = await this.repository.update(id, changes);
        if (!updated) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return updated;
    }
    async delete(id) {
        if (!(await this.repository.delete(id))) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
    }
    async assertUnique(data, ownId) {
        const found = await Promise.all([
            data.matricula ? this.repository.findByEnrollment(data.matricula) : null,
            data.documento ? this.repository.findByDocumento(data.documento) : null,
            data.email ? this.repository.findByEmail(data.email) : null,
        ]);
        const errors = ['matricula', 'documento', 'email']
            .filter((_, index) => found[index] && found[index].id !== ownId)
            .map((field) => `El campo ${field} ya está registrado`);
        if (errors.length) {
            throw new common_1.BadRequestException(errors);
        }
    }
    findAll() {
        return this.repository.findAll();
    }
    async findById(id) {
        const student = await this.repository.findById(id);
        if (!student) {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
        return student;
    }
    findByDocumento(documento) {
        return this.repository.findByDocumento(documento);
    }
    FindActive() {
        return this.repository.FindActive();
    }
    async validateEnrollment(matricula) {
        const student = await this.repository.findByEnrollment(matricula);
        if (!student) {
            throw new common_1.NotFoundException('Matricula no existe');
        }
        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO'
        };
    }
    findBySemester(semestre) {
        return this.repository.findBySemester(semestre);
    }
    findByCareer(carrera) {
        return this.repository.findByCareer(carrera);
    }
    async findGraduatedById(id) {
        const student = await this.findById(id);
        if (student.estado !== 'GRADUADO') {
            throw new common_1.NotFoundException(`Estudiante con id ${id} no es graduado`);
        }
        return student;
    }
    findGraduates() {
        return this.repository.findGraduates();
    }
    findByMinimumAverage(minimumAverage) {
        return this.repository.findByMinimumAverage(minimumAverage);
    }
    getAcademicStatistics() {
        return this.repository.getAcademicStatistics();
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(student_repository_interface_1.STUDENTS_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], StudentsService);
//# sourceMappingURL=students.service.js.map