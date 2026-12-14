export interface AcademicRecord {
    universityId: string;
    enroment: string;
    document: string;
    fullName: string;
    program: string;
    semester: string | null;
    academicYear: string | null;
    average: number | null;
    status: 'active' | 'inactive' | 'graduated' ;
    
}