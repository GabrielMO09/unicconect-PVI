namespace UniversityC.Api.Entities;

public class Student
{
    public int RecordId { get; set; }
    public string RegistrationNumber { get; set; } = string.Empty;
    public string NationalId { get; set; } = string.Empty;
    public string GivenName { get; set; } = string.Empty;
    public string FamilyName { get; set; } = string.Empty;
    public string DegreeProgram { get; set; } = string.Empty;
    public int AcademicTerm { get; set; }
    public decimal GradePointAverage { get; set; }
    public string EnrollmentStatus { get; set; } = "E";
}
