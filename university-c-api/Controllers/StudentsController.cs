using Microsoft.AspNetCore.Mvc;
using UniversityC.Api.DTOs;
using UniversityC.Api.Entities;
using UniversityC.Api.Services;

namespace UniversityC.Api.Controllers;

[ApiController]
[Route("api")]
public class StudentsController(StudentService service) : ControllerBase
{
    [HttpGet] public IActionResult Root() => Ok(new { Message = "UniConnect SCZ - Universidad C", Status = "OK" });

    [HttpGet("learners")] public Task<List<Student>> List(CancellationToken ct) => service.ListAsync(ct);
    [HttpGet("learners/{id:int}")] public Task<Student> Get(int id, CancellationToken ct) => service.GetAsync(id, ct);
    [HttpGet("learners/national-id/{document}")] public Task<Student> ByDocument(string document, CancellationToken ct) => service.GetByNationalIdAsync(document, ct);
    [HttpGet("learners/registration/{code}")] public Task<Student> ByRegistration(string code, CancellationToken ct) => service.GetByRegistrationAsync(code, ct);
    [HttpGet("learners/enrolled")] public Task<List<Student>> Enrolled(CancellationToken ct) => service.EnrolledAsync(ct);
    [HttpGet("learners/verify/{code}")] public Task<EnrollmentCheckDto> Verify(string code, CancellationToken ct) => service.VerifyAsync(code, ct);
    [HttpGet("learners/graduated")] public Task<List<Student>> Graduated(CancellationToken ct) => service.GraduatedAsync(ct);
    [HttpGet("learners/term/{term:int}")] public Task<List<Student>> ByTerm(int term, CancellationToken ct) => service.ByTermAsync(term, ct);
    [HttpGet("learners/degree/{degree}")] public Task<List<Student>> ByDegree(string degree, CancellationToken ct) => service.ByDegreeAsync(degree, ct);
    [HttpGet("learners/min-gpa/{gpa:decimal}")] public Task<List<Student>> MinGpa(decimal gpa, CancellationToken ct) => service.MinGpaAsync(gpa, ct);
    [HttpGet("learners/summary")] public Task<StudentSummaryDto> Summary(CancellationToken ct) => service.SummaryAsync(ct);

    [HttpPost("learners")]
    public async Task<IActionResult> Create(CreateStudentDto dto, CancellationToken ct)
    {
        var s = await service.CreateAsync(dto, ct);
        return CreatedAtAction(nameof(Get), new { id = s.RecordId }, s);
    }

    [HttpPut("learners/{id:int}")] public Task<Student> Update(int id, UpdateStudentDto dto, CancellationToken ct) => service.UpdateAsync(id, dto, ct);

    [HttpDelete("learners/{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }
}
