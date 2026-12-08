// aplicar patron de diseño repository para solucion alterna a la memoria.
import { Injectable } from '@nestjs/common';
import { STUDENTS } from '../data/students.data';
import {student} from '../interfaces/student.interface';
import { StudentsRepository } from './student.repository.interface';
import { read } from 'fs';
import { on } from 'events';

@Injectable()
export class MemoryStudentRepository implements StudentsRepository {
    private readonly students: student[] = STUDENTS;
    async findAll(): Promise<student[]> {
        return this.students;
    }
    async findByEnrollment(matricula: string): Promise<student | null> {
        const student = this.students.find(student => student.matricula === matricula);
        return student || null;
    }
    async findById(id: number): Promise<student | null> {
        const student = this.students.find(student => student.id === id);
        return student || null;
    }
    async FindActive(): Promise<student[]> {
        return this.students.filter(student => student.estado === 'ACTIVO');
    }
    async findByDocumento(documento: string): Promise<student | null> {
        const student = this.students.find(student => student.documento === documento);
        return student || null;
    }
    async validateEnrollment(matricula: string): Promise<boolean> {
        const student = this.students.find(student => student.matricula === matricula);
        return student ? student.estado === 'ACTIVO' : false;
    }
    async findGraduatedById(id: number): Promise<student | null> {
        const student = this.students.find(student => student.id === id && student.estado === 'GRADUADO');
        return student || null;
    }
    async findBySemester(semestre: number): Promise<student[]> {
        return this.students.filter(student => student.semestre === semestre);
    }
    async findByCareer(carrera: string): Promise<student[]> {
        return this.students.filter(student => student.carrera === carrera);
    }
    async findGraduates(): Promise<student[]> {
        return this.students.filter(student => student.estado === 'GRADUADO');
    }
    async findByMinimumAverage(promedio: number): Promise<student[]> {
        return this.students.filter(student => student.promedio >= promedio);
    }
    async getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }> {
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
}