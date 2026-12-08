export declare class StudentEntity {
    id: number;
    nombres: string;
    apellidos: string;
    matricula: string;
    carrera: string;
    semestre: number;
    promedio: number;
    documento: string;
    email: string;
    estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
