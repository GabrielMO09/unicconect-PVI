namespace UniversityC.Api.DTOs;

// Sin registros: contadores en 0 y AverageGpa = null.
public record StudentSummaryDto(int Total, int Enrolled, int Withdrawn, int Graduated, decimal? AverageGpa);

public record EnrollmentCheckDto(string RegistrationNumber, string EnrollmentStatus, bool IsValid);
