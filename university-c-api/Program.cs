using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using UniversityC.Api.Data;
using UniversityC.Api.Interfaces;
using UniversityC.Api.Repositories;
using UniversityC.Api.Services;

// Como A y B: lee el .env local (si existe); las variables ya definidas (Docker) tienen prioridad.
if (File.Exists(".env"))
    foreach (var l in File.ReadAllLines(".env"))
        if (l.Split('=', 2) is [var k, var v] && !l.StartsWith('#') && Environment.GetEnvironmentVariable(k.Trim()) is null)
            Environment.SetEnvironmentVariable(k.Trim(), v.Trim());

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.PropertyNamingPolicy = null); // PascalCase
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

if (builder.Configuration["RepositoryProvider"] == "Memory")
{
    builder.Services.AddSingleton<IStudentRepository, MemoryStudentRepository>();
}
else
{
    builder.Services.AddDbContext<UniversityDbContext>(o =>
        o.UseSqlServer(builder.Configuration.GetConnectionString("UniversityDb")));
    builder.Services.AddScoped<IStudentRepository, StudentRepository>();
}
builder.Services.AddScoped<StudentService>();

var app = builder.Build();

// Mapeo único de errores de negocio; cualquier otra excepción es 500 sin detalles internos.
app.UseExceptionHandler(h => h.Run(async ctx =>
{
    var ex = ctx.Features.Get<IExceptionHandlerFeature>()?.Error;
    var (code, msg) = ex switch
    {
        NotFoundException e => (404, e.Message),
        DuplicateStudentException e => (409, e.Message),
        _ => (500, "Error interno del servidor"),
    };
    ctx.Response.StatusCode = code;
    await ctx.Response.WriteAsJsonAsync(new { Status = code, Error = msg });
}));

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();
app.Run();

public partial class Program;
