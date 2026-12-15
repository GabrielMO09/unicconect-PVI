using UniversityC.Api.DTOs;
using UniversityC.Api.Entities;
using UniversityC.Api.Interfaces;

namespace UniversityC.Api.Services;

public class NotFoundException(string message) : Exception(message);

public class StudentService(IStudentRepository repo)
{
    public Task<List<Student>> ListAsync(CancellationToken ct) => repo.ListAsync(ct);
    public Task<List<Student>> EnrolledAsync(CancellationToken ct) => repo.ListByStatusAsync("E", ct);
    public Task<List<Student>> GraduatedAsync(CancellationToken ct) => repo.ListByStatusAsync("G", ct);
    public Task<List<Student>> ByTermAsync(int term, CancellationToken ct) => repo.ListByTermAsync(term, ct);
    public Task<List<Student>> ByDegreeAsync(string degree, CancellationToken ct) => repo.ListByDegreeAsync(degree.Trim(), ct);
    public Task<List<Student>> MinGpaAsync(decimal gpa, CancellationToken ct) => repo.ListByMinGpaAsync(gpa, ct);
    public Task<StudentSummaryDto> SummaryAsync(CancellationToken ct) => repo.GetSummaryAsync(ct);

    public async Task<Student> GetAsync(int id, CancellationToken ct) =>
        await repo.GetByIdAsync(id, ct) ?? throw new NotFoundException($"Estudiante {id} no existe");

    public async Task<Student> GetByNationalIdAsync(string doc, CancellationToken ct) =>
        await repo.GetByNationalIdAsync(doc.Trim(), ct) ?? throw new NotFoundException("Documento no existe");

    public async Task<Student> GetByRegistrationAsync(string code, CancellationToken ct) =>
        await repo.GetByRegistrationAsync(code.Trim(), ct) ?? throw new NotFoundException("Matrícula no existe");

    // Misma semántica que A y B: 404 si no existe; válida si está activa (E).
    public async Task<EnrollmentCheckDto> VerifyAsync(string code, CancellationToken ct)
    {
        var s = await GetByRegistrationAsync(code, ct);
        return new(s.RegistrationNumber, s.EnrollmentStatus, s.EnrollmentStatus == "E");
    }

    public async Task<Student> CreateAsync(CreateStudentDto dto, CancellationToken ct)
    {
        var s = Map(dto, new Student());
        await EnsureUniqueAsync(s, 0, ct);
        return await repo.AddAsync(s, ct);
    }

    public async Task<Student> UpdateAsync(int id, UpdateStudentDto dto, CancellationToken ct)
    {
        var s = Map(dto, new Student());
        await EnsureUniqueAsync(s, id, ct);
        return await repo.UpdateAsync(id, s, ct) ?? throw new NotFoundException($"Estudiante {id} no existe");
    }

    public async Task DeleteAsync(int id, CancellationToken ct)
    {
        if (!await repo.DeleteAsync(id, ct)) throw new NotFoundException($"Estudiante {id} no existe");
    }

    private async Task EnsureUniqueAsync(Student s, int ignoreId, CancellationToken ct)
    {
        var byReg = await repo.GetByRegistrationAsync(s.RegistrationNumber, ct);
        var byDoc = await repo.GetByNationalIdAsync(s.NationalId, ct);
        if ((byReg is not null && byReg.RecordId != ignoreId) || (byDoc is not null && byDoc.RecordId != ignoreId))
            throw new DuplicateStudentException("La matrícula o el documento ya existe");
    }

    private static Student Map(CreateStudentDto d, Student s)
    {
        s.RegistrationNumber = d.RegistrationNumber.Trim();
        s.NationalId = d.NationalId.Trim();
        s.GivenName = d.GivenName.Trim();
        s.FamilyName = d.FamilyName.Trim();
        s.DegreeProgram = d.DegreeProgram.Trim();
        s.AcademicTerm = d.AcademicTerm;
        s.GradePointAverage = d.GradePointAverage;
        s.EnrollmentStatus = d.EnrollmentStatus;
        return s;
    }
}
