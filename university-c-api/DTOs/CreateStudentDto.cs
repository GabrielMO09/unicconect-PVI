using System.ComponentModel.DataAnnotations;

namespace UniversityC.Api.DTOs;

public class CreateStudentDto
{
    [Required, StringLength(40)] public string RegistrationNumber { get; set; } = string.Empty;
    [Required, StringLength(30)] public string NationalId { get; set; } = string.Empty;
    [Required, StringLength(100)] public string GivenName { get; set; } = string.Empty;
    [Required, StringLength(100)] public string FamilyName { get; set; } = string.Empty;
    [Required, StringLength(100)] public string DegreeProgram { get; set; } = string.Empty;
    [Range(1, 12)] public int AcademicTerm { get; set; }
    [Range(typeof(decimal), "0", "4")] public decimal GradePointAverage { get; set; }
    [Required, RegularExpression("^[EWG]$", ErrorMessage = "EnrollmentStatus debe ser E, W o G")]
    public string EnrollmentStatus { get; set; } = "E";
}
