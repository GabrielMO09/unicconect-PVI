using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace UniversityC.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Students",
                columns: table => new
                {
                    RecordId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RegistrationNumber = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    NationalId = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    GivenName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    FamilyName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    DegreeProgram = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    AcademicTerm = table.Column<int>(type: "int", nullable: false),
                    GradePointAverage = table.Column<decimal>(type: "decimal(4,2)", precision: 4, scale: 2, nullable: false),
                    EnrollmentStatus = table.Column<string>(type: "char(1)", unicode: false, fixedLength: true, maxLength: 1, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Students", x => x.RecordId);
                    table.CheckConstraint("CK_Students_AcademicTerm", "[AcademicTerm] BETWEEN 1 AND 12");
                    table.CheckConstraint("CK_Students_Gpa", "[GradePointAverage] BETWEEN 0 AND 4");
                    table.CheckConstraint("CK_Students_Status", "[EnrollmentStatus] IN ('E','W','G')");
                });

            migrationBuilder.InsertData(
                table: "Students",
                columns: new[] { "RecordId", "AcademicTerm", "DegreeProgram", "EnrollmentStatus", "FamilyName", "GivenName", "GradePointAverage", "NationalId", "RegistrationNumber" },
                values: new object[,]
                {
                    { 1, 5, "Computer Science", "E", "Mendoza", "Alejandro", 3.60m, "9876543SC", "UC-2026-001" },
                    { 2, 3, "Law", "E", "Rojas", "Valeria", 2.80m, "9876544SC", "UC-2026-002" },
                    { 3, 8, "Business Administration", "G", "Flores", "Diego", 3.90m, "9876545SC", "UC-2026-003" },
                    { 4, 2, "Computer Science", "W", "Vargas", "Camila", 1.50m, "9876546SC", "UC-2026-004" },
                    { 5, 1, "Engineering", "E", "Suarez", "Mateo", 0.00m, "9876547SC", "UC-2026-005" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Students_NationalId",
                table: "Students",
                column: "NationalId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Students_RegistrationNumber",
                table: "Students",
                column: "RegistrationNumber",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Students");
        }
    }
}
