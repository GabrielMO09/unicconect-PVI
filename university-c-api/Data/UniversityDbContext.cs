using Microsoft.EntityFrameworkCore;
using UniversityC.Api.Entities;

namespace UniversityC.Api.Data;

public class UniversityDbContext(DbContextOptions<UniversityDbContext> options) : DbContext(options)
{
    public DbSet<Student> Students => Set<Student>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Student>(e =>
        {
            e.ToTable("Students", t =>
            {
                t.HasCheckConstraint("CK_Students_AcademicTerm", "[AcademicTerm] BETWEEN 1 AND 12");
                t.HasCheckConstraint("CK_Students_Gpa", "[GradePointAverage] BETWEEN 0 AND 4");
                t.HasCheckConstraint("CK_Students_Status", "[EnrollmentStatus] IN ('E','W','G')");
            });
            e.HasKey(x => x.RecordId);
            e.Property(x => x.RegistrationNumber).IsRequired().HasMaxLength(40);
            e.Property(x => x.NationalId).IsRequired().HasMaxLength(30);
            e.Property(x => x.GivenName).IsRequired().HasMaxLength(100);
            e.Property(x => x.FamilyName).IsRequired().HasMaxLength(100);
            e.Property(x => x.DegreeProgram).IsRequired().HasMaxLength(100);
            e.Property(x => x.GradePointAverage).HasPrecision(4, 2);
            e.Property(x => x.EnrollmentStatus).IsRequired().HasMaxLength(1).IsFixedLength().IsUnicode(false);
            e.HasIndex(x => x.RegistrationNumber).IsUnique();
            e.HasIndex(x => x.NationalId).IsUnique();
            // Datos de desarrollo/pruebas (idempotentes: forman parte de la migración).
            e.HasData(
                S(1, "UC-2026-001", "9876543SC", "Alejandro", "Mendoza", "Computer Science", 5, 3.60m, "E"),
                S(2, "UC-2026-002", "9876544SC", "Valeria", "Rojas", "Law", 3, 2.80m, "E"),
                S(3, "UC-2026-003", "9876545SC", "Diego", "Flores", "Business Administration", 8, 3.90m, "G"),
                S(4, "UC-2026-004", "9876546SC", "Camila", "Vargas", "Computer Science", 2, 1.50m, "W"),
                S(5, "UC-2026-005", "9876547SC", "Mateo", "Suarez", "Engineering", 1, 0.00m, "E"));
        });
    }

    private static Student S(int id, string reg, string doc, string gn, string fn, string deg, int term, decimal gpa, string st) => new()
    {
        RecordId = id, RegistrationNumber = reg, NationalId = doc, GivenName = gn, FamilyName = fn,
        DegreeProgram = deg, AcademicTerm = term, GradePointAverage = gpa, EnrollmentStatus = st,
    };
}
