using UniversityC.Api.DTOs;
using UniversityC.Api.Entities;

namespace UniversityC.Api.Interfaces;

// Lanzada por el repositorio cuando la BD rechaza una matrícula/documento duplicado.
public class DuplicateStudentException(string message) : Exception(message);

public interface IStudentRepository
{
    Task<List<Student>> ListAsync(CancellationToken ct = default);
    Task<Student?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<Student?> GetByNationalIdAsync(string nationalId, CancellationToken ct = default);
    Task<Student?> GetByRegistrationAsync(string code, CancellationToken ct = default);
    Task<List<Student>> ListByStatusAsync(string status, CancellationToken ct = default);
    Task<List<Student>> ListByTermAsync(int term, CancellationToken ct = default);
    Task<List<Student>> ListByDegreeAsync(string degree, CancellationToken ct = default);
    Task<List<Student>> ListByMinGpaAsync(decimal gpa, CancellationToken ct = default);
    Task<StudentSummaryDto> GetSummaryAsync(CancellationToken ct = default);
    Task<Student> AddAsync(Student student, CancellationToken ct = default);
    Task<Student?> UpdateAsync(int id, Student values, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}
