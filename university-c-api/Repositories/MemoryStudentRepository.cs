using UniversityC.Api.DTOs;
using UniversityC.Api.Entities;
using UniversityC.Api.Interfaces;

namespace UniversityC.Api.Repositories;

// Para pruebas/desarrollo (RepositoryProvider=Memory). Singleton: todas las operaciones van bajo lock.
public class MemoryStudentRepository : IStudentRepository
{
    private readonly object _l = new();
    private readonly List<Student> _items = [
        N(1, "UC-2026-001", "9876543SC", "Alejandro", "Mendoza", "Computer Science", 5, 3.60m, "E"),
        N(2, "UC-2026-002", "9876544SC", "Valeria", "Rojas", "Law", 3, 2.80m, "E"),
        N(3, "UC-2026-003", "9876545SC", "Diego", "Flores", "Business Administration", 8, 3.90m, "G"),
        N(4, "UC-2026-004", "9876546SC", "Camila", "Vargas", "Computer Science", 2, 1.50m, "W"),
        N(5, "UC-2026-005", "9876547SC", "Mateo", "Suarez", "Engineering", 1, 0.00m, "E")];
    private int _next = 6;

    private static Student N(int id, string reg, string doc, string gn, string fn, string deg, int t, decimal g, string st) => new()
    { RecordId = id, RegistrationNumber = reg, NationalId = doc, GivenName = gn, FamilyName = fn, DegreeProgram = deg, AcademicTerm = t, GradePointAverage = g, EnrollmentStatus = st };

    private static Student Copy(Student s) => N(s.RecordId, s.RegistrationNumber, s.NationalId, s.GivenName, s.FamilyName, s.DegreeProgram, s.AcademicTerm, s.GradePointAverage, s.EnrollmentStatus);
    private static readonly StringComparison CI = StringComparison.OrdinalIgnoreCase;

    private Task<List<Student>> Where(Func<Student, bool> p) { lock (_l) return Task.FromResult(_items.Where(p).Select(Copy).ToList()); }
    private Task<Student?> First(Func<Student, bool> p) { lock (_l) return Task.FromResult(_items.Where(p).Select(Copy).FirstOrDefault()); }

    public Task<List<Student>> ListAsync(CancellationToken ct = default) => Where(_ => true);
    public Task<Student?> GetByIdAsync(int id, CancellationToken ct = default) => First(s => s.RecordId == id);
    public Task<Student?> GetByNationalIdAsync(string n, CancellationToken ct = default) => First(s => s.NationalId.Equals(n, CI));
    public Task<Student?> GetByRegistrationAsync(string c, CancellationToken ct = default) => First(s => s.RegistrationNumber.Equals(c, CI));
    public Task<List<Student>> ListByStatusAsync(string st, CancellationToken ct = default) => Where(s => s.EnrollmentStatus == st);
    public Task<List<Student>> ListByTermAsync(int t, CancellationToken ct = default) => Where(s => s.AcademicTerm == t);
    public Task<List<Student>> ListByDegreeAsync(string d, CancellationToken ct = default) => Where(s => s.DegreeProgram.Equals(d, CI));
    public Task<List<Student>> ListByMinGpaAsync(decimal g, CancellationToken ct = default) => Where(s => s.GradePointAverage >= g);

    public Task<StudentSummaryDto> GetSummaryAsync(CancellationToken ct = default)
    {
        lock (_l)
        {
            var n = _items.Count;
            return Task.FromResult(new StudentSummaryDto(n, _items.Count(s => s.EnrollmentStatus == "E"),
                _items.Count(s => s.EnrollmentStatus == "W"), _items.Count(s => s.EnrollmentStatus == "G"),
                n == 0 ? null : Math.Round(_items.Average(s => s.GradePointAverage), 2)));
        }
    }

    private void CheckUnique(Student v, int ignoreId)
    {
        if (_items.Any(s => s.RecordId != ignoreId &&
            (s.RegistrationNumber.Equals(v.RegistrationNumber, CI) || s.NationalId.Equals(v.NationalId, CI))))
            throw new DuplicateStudentException("La matrícula o el documento ya existe");
    }

    public Task<Student> AddAsync(Student student, CancellationToken ct = default)
    {
        lock (_l)
        {
            CheckUnique(student, 0);
            var c = Copy(student); c.RecordId = _next++;
            _items.Add(c);
            return Task.FromResult(Copy(c));
        }
    }

    public Task<Student?> UpdateAsync(int id, Student v, CancellationToken ct = default)
    {
        lock (_l)
        {
            var i = _items.FindIndex(s => s.RecordId == id);
            if (i < 0) return Task.FromResult<Student?>(null);
            CheckUnique(v, id);
            var c = Copy(v); c.RecordId = id; _items[i] = c;
            return Task.FromResult<Student?>(Copy(c));
        }
    }

    public Task<bool> DeleteAsync(int id, CancellationToken ct = default) { lock (_l) return Task.FromResult(_items.RemoveAll(s => s.RecordId == id) > 0); }
}
