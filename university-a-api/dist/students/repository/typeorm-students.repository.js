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
exports.TypeOrmStudentRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const students_entity_1 = require("../entities/students.entity");
let TypeOrmStudentRepository = class TypeOrmStudentRepository {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    findByEmail(email) {
        return this.repository.findOneBy({ email });
    }
    create(data) {
        return this.repository.save(this.repository.create(data));
    }
    async update(id, data) {
        const student = await this.repository.findOneBy({ id });
        return student ? this.repository.save(this.repository.merge(student, data)) : null;
    }
    async delete(id) {
        const result = await this.repository.delete(id);
        return !!result.affected;
    }
    findAll() {
        return this.repository.find();
    }
    findById(id) {
        return this.repository.findOneBy({ id });
    }
    FindActive() {
        return this.repository.findBy({ estado: 'ACTIVO' });
    }
    findByDocumento(documento) {
        return this.repository.findOneBy({ documento });
    }
    findByEnrollment(matricula) {
        return this.repository.findOneBy({ matricula });
    }
    async validateEnrollment(matricula) {
        const student = await this.repository.findOneBy({ matricula });
        return student ? student.estado === 'ACTIVO' : false;
    }
    findGraduatedById(id) {
        return this.repository.findOneBy({ id, estado: 'GRADUADO' });
    }
    findBySemester(semestre) {
        return this.repository.findBy({ semestre });
    }
    findByCareer(carrera) {
        return this.repository.findBy({ carrera });
    }
    findGraduates() {
        return this.repository.findBy({ estado: 'GRADUADO' });
    }
    findByMinimumAverage(promedio) {
        return this.repository.createQueryBuilder('student')
            .where('student.promedio >= :promedio', { promedio })
            .getMany();
    }
    async getAcademicStatistics() {
        const totalStudents = await this.repository.count();
        const activeStudents = await this.repository.count({ where: { estado: 'ACTIVO' } });
        const inactiveStudents = await this.repository.count({ where: { estado: 'INACTIVO' } });
        const graduatedStudents = await this.repository.count({ where: { estado: 'GRADUADO' } });
        const averageGrade = await this.repository.createQueryBuilder('student')
            .select('AVG(student.promedio)', 'average')
            .getRawOne();
        return {
            totalStudents,
            activeStudents,
            inactiveStudents,
            graduatedStudents,
            averageGrade: parseFloat(averageGrade.average)
        };
    }
};
exports.TypeOrmStudentRepository = TypeOrmStudentRepository;
exports.TypeOrmStudentRepository = TypeOrmStudentRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(students_entity_1.StudentEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TypeOrmStudentRepository);
//# sourceMappingURL=typeorm-students.repository.js.map