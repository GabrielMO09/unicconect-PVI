import { CreateStudentDto } from './create-student.dto';
declare const QueryStudentDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreateStudentDto, "semestre" | "promedio">>>;
export declare class QueryStudentDto extends QueryStudentDto_base {
    promedioMinimo?: number;
    promedioMaximo?: number;
}
export {};
