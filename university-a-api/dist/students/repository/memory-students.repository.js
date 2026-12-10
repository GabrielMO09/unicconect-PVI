"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryStudentRepository = void 0;
const common_1 = require("@nestjs/common");
const students_data_1 = require("../data/students.data");
let MemoryStudentRepository = class MemoryStudentRepository {
    students = students_data_1.STUDENTS;
    async findByEmail(email) {
        return this.students.find(student => student.email === email) || null;
    }
    async create(data) {
        const id = Math.max(0, ...this.students.map(student => student.id)) + 1;
        const created = { id, ...data };
        this.students.push(created);
        return created;
    }
    async update(id, data) {
        const student = this.students.find(student => student.id === id);
        return student ? Object.assign(student, data) : null;
    }
    async delete(id) {
        const index = this.students.findIndex(student => student.id === id);
        if (index === -1)
            return false;
        this.students.splice(index, 1);
        return true;
    }
    async findAll() {
        return this.students;
    }
    async findByEnrollment(matricula) {
        const student = this.students.find(student => student.matricula === matricula);
        return student || null;
    }
    async findById(id) {
        const student = this.students.find(student => student.id === id);
        return student || null;
    }
    async FindActive() {
        return this.students.filter(student => student.estado === 'ACTIVO');
    }
    async findByDocumento(documento) {
        const student = this.students.find(student => student.documento === documento);
        return student || null;
    }
    async validateEnrollment(matricula) {
        const student = this.students.find(student => student.matricula === matricula);
        return student ? student.estado === 'ACTIVO' : false;
    }
    async findGraduatedById(id) {
        const student = this.students.find(student => student.id === id && student.estado === 'GRADUADO');
        return student || null;
    }
    async findBySemester(semestre) {
        return this.students.filter(student => student.semestre === semestre);
    }
    async findByCareer(carrera) {
        return this.students.filter(student => student.carrera === carrera);
    }
    async findGraduates() {
        return this.students.filter(student => student.estado === 'GRADUADO');
    }
    async findByMinimumAverage(promedio) {
        return this.students.filter(student => student.promedio >= promedio);
    }
    async getAcademicStatistics() {
        const totalStudents = this.students.length;
        const activeStudents = this.students.filter(student => student.estado === 'ACTIVO').length;
        const inactiveStudents = this.students.filter(student => student.estado === 'INACTIVO').length;
        const graduatedStudents = this.students.filter(student => student.estado === 'GRADUADO').length;
        const averageGrade = totalStudents > 0 ? this.students.reduce((sum, student) => sum + student.promedio, 0) / totalStudents : 0;
        return {
            totalStudents,
            activeStudents,
            inactiveStudents,
            graduatedStudents,
            averageGrade
        };
    }
};
exports.MemoryStudentRepository = MemoryStudentRepository;
exports.MemoryStudentRepository = MemoryStudentRepository = __decorate([
    (0, common_1.Injectable)()
], MemoryStudentRepository);
//# sourceMappingURL=memory-students.repository.js.map