using Xunit;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using UniversityC.Api.Data;
using UniversityC.Api.DTOs;
using UniversityC.Api.Interfaces;
using UniversityC.Api.Repositories;
using UniversityC.Api.Services;

namespace UniversityC.Api.Tests;

public class StudentTests
{
    private static CreateStudentDto Dto(string reg = "T-1", string doc = "D-1", decimal gpa = 3m, int term = 3, string st = "E") => new()
    { RegistrationNumber = reg, NationalId = doc, GivenName = " Ana ", FamilyName = "Paz", DegreeProgram = "Law", AcademicTerm = term, GradePointAverage = gpa, EnrollmentStatus = st };

    private static StudentService Svc() => new(new MemoryStudentRepository());
    private static readonly CancellationToken Ct = default;

    [Fact] public async Task Create_trims_and_assigns_id()
    {
        var s = await Svc().CreateAsync(Dto(), Ct);
        Assert.Equal(6, s.RecordId); Assert.Equal("Ana", s.GivenName);
    }

    [Fact] public async Task Duplicate_registration_or_document_throws()
    {
        var svc = Svc();
        await Assert.ThrowsAsync<DuplicateStudentException>(() => svc.CreateAsync(Dto(reg: "UC-2026-001"), Ct));
        await Assert.ThrowsAsync<DuplicateStudentException>(() => svc.CreateAsync(Dto(doc: "9876543SC"), Ct));
        Assert.Equal(5, (await svc.ListAsync(Ct)).Count);
    }

    [Fact] public async Task Missing_throws_not_found()
    {
        var svc = Svc();
        await Assert.ThrowsAsync<NotFoundException>(() => svc.GetAsync(99, Ct));
        await Assert.ThrowsAsync<NotFoundException>(() => svc.DeleteAsync(99, Ct));
        await Assert.ThrowsAsync<NotFoundException>(() => svc.VerifyAsync("nope", Ct));
    }

    [Fact] public async Task Filters_and_summary()
    {
        var svc = Svc();
        Assert.Equal(3, (await svc.EnrolledAsync(Ct)).Count);
        Assert.Single(await svc.GraduatedAsync(Ct));
        Assert.Equal(2, (await svc.ByDegreeAsync("computer SCIENCE", Ct)).Count);
        Assert.Equal(2, (await svc.MinGpaAsync(3.6m, Ct)).Count); // inclusivo
        var sum = await svc.SummaryAsync(Ct);
        Assert.Equal((5, 3, 1, 1, 2.36m), (sum.Total, sum.Enrolled, sum.Withdrawn, sum.Graduated, sum.AverageGpa));
        Assert.False((await svc.VerifyAsync("UC-2026-004", Ct)).IsValid);
    }

    [Theory]
    [InlineData(-1, 3, "E")] [InlineData(4.01, 3, "E")] [InlineData(3, 0, "E")] [InlineData(3, 13, "E")] [InlineData(3, 3, "X")]
    public void Invalid_dto_fails_validation(double gpa, int term, string st)
    {
        var dto = Dto(gpa: Math.Round((decimal)gpa, 2), term: term, st: st);
        Assert.False(Validator.TryValidateObject(dto, new ValidationContext(dto), new List<ValidationResult>(), true));
    }

    // Contra SQL Server real (solo si UNIVERSITYC_TEST_DB está definida): índices únicos y CHECK no existen en memoria.
    [Fact] public async Task SqlServer_enforces_unique_and_check()
    {
        var cs = Environment.GetEnvironmentVariable("UNIVERSITYC_TEST_DB");
        if (cs is null) return;
        var opts = new DbContextOptionsBuilder<UniversityDbContext>().UseSqlServer(cs).Options;
        await using var db = new UniversityDbContext(opts);
        await db.Database.EnsureDeletedAsync(); await db.Database.MigrateAsync();
        var svc = new StudentService(new StudentRepository(db));
        Assert.Equal(5, (await svc.ListAsync(Ct)).Count);
        // Salta la validación del servicio para provocar la restricción de la BD.
        var repo = new StudentRepository(db);
        await Assert.ThrowsAsync<DuplicateStudentException>(() => repo.AddAsync(new() { RegistrationNumber = "UC-2026-001", NationalId = "Z", GivenName = "a", FamilyName = "b", DegreeProgram = "c", AcademicTerm = 1, GradePointAverage = 1, EnrollmentStatus = "E" }, Ct));
        db.ChangeTracker.Clear();
        await Assert.ThrowsAsync<DbUpdateException>(() => repo.AddAsync(new() { RegistrationNumber = "Q", NationalId = "Q", GivenName = "a", FamilyName = "b", DegreeProgram = "c", AcademicTerm = 13, GradePointAverage = 1, EnrollmentStatus = "E" }, Ct));
        await db.Database.EnsureDeletedAsync();
    }
}
