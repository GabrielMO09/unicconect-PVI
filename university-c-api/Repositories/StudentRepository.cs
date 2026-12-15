using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using UniversityC.Api.Data;
using UniversityC.Api.DTOs;
using UniversityC.Api.Entities;
using UniversityC.Api.Interfaces;

namespace UniversityC.Api.Repositories;

public class StudentRepository(UniversityDbContext db) : IStudentRepository
{
    private IQueryable<Student> Q => db.Students.AsNoTracking().OrderBy(s => s.RecordId);

    public Task<List<Student>> ListAsync(CancellationToken ct = default) => Q.ToListAsync(ct);
    public Task<Student?> GetByIdAsync(int id, CancellationToken ct = default) => Q.FirstOrDefaultAsync(s => s.RecordId == id, ct);
    public Task<Student?> GetByNationalIdAsync(string n, CancellationToken ct = default) => Q.FirstOrDefaultAsync(s => s.NationalId == n, ct);
    public Task<Student?> GetByRegistrationAsync(string c, CancellationToken ct = default) => Q.FirstOrDefaultAsync(s => s.RegistrationNumber == c, ct);
    public Task<List<Student>> ListByStatusAsync(string st, CancellationToken ct = default) => Q.Where(s => s.EnrollmentStatus == st).ToListAsync(ct);
    public Task<List<Student>> ListByTermAsync(int t, CancellationToken ct = default) => Q.Where(s => s.AcademicTerm == t).ToListAsync(ct);
    // La collation por defecto de SQL Server (CI_AS) hace la comparación insensible a mayúsculas.
    public Task<List<Student>> ListByDegreeAsync(string d, CancellationToken ct = default) => Q.Where(s => s.DegreeProgram == d).ToListAsync(ct);
    public Task<List<Student>> ListByMinGpaAsync(decimal g, CancellationToken ct = default) => Q.Where(s => s.GradePointAverage >= g).ToListAsync(ct);

    public async Task<StudentSummaryDto> GetSummaryAsync(CancellationToken ct = default)
    {
        var rows = await db.Students.AsNoTracking().GroupBy(_ => 1).Select(g => new
        {
            Total = g.Count(),
            E = g.Count(s => s.EnrollmentStatus == "E"),
            W = g.Count(s => s.EnrollmentStatus == "W"),
            G = g.Count(s => s.EnrollmentStatus == "G"),
            Avg = g.Average(s => s.GradePointAverage),
        }).FirstOrDefaultAsync(ct);
        return rows is null ? new(0, 0, 0, 0, null) : new(rows.Total, rows.E, rows.W, rows.G, Math.Round(rows.Avg, 2));
    }

    public async Task<Student> AddAsync(Student student, CancellationToken ct = default)
    {
        db.Students.Add(student);
        await SaveAsync(ct);
        return student;
    }

    public async Task<Student?> UpdateAsync(int id, Student v, CancellationToken ct = default)
    {
        var s = await db.Students.FirstOrDefaultAsync(x => x.RecordId == id, ct);
        if (s is null) return null;
        s.RegistrationNumber = v.RegistrationNumber; s.NationalId = v.NationalId;
        s.GivenName = v.GivenName; s.FamilyName = v.FamilyName; s.DegreeProgram = v.DegreeProgram;
        s.AcademicTerm = v.AcademicTerm; s.GradePointAverage = v.GradePointAverage; s.EnrollmentStatus = v.EnrollmentStatus;
        await SaveAsync(ct);
        return s;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken ct = default) =>
        await db.Students.Where(s => s.RecordId == id).ExecuteDeleteAsync(ct) > 0;

    private async Task SaveAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        // 2601/2627: violación de índice/restricción única. No se expone el mensaje de SQL Server.
        catch (DbUpdateException e) when (e.InnerException is SqlException { Number: 2601 or 2627 })
        {
            throw new DuplicateStudentException("La matrícula o el documento ya existe");
        }
    }
}
