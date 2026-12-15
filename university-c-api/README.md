# Universidad C — ASP.NET Core (.NET 10) + EF Core 10 + SQL Server 2022

API en `http://localhost:3003/api`, JSON PascalCase, GPA escala 0–4, estados `E`/`W`/`G`.
Arquitectura: Controller → `StudentService` → `IStudentRepository` (`StudentRepository` EF Core | `MemoryStudentRepository`).
Repositorio por configuración: `RepositoryProvider` = `SqlServer` (defecto) o `Memory`.

## Ejecución
Variables `SQLSERVER_SA_PASSWORD`, `SQLSERVER_HOST_PORT`, `UNIVERSITY_C_PORT` en el `.env` de la raíz (ver `.env.example`).

```powershell
docker compose up -d university-c-db            # desde la raíz del repo
$env:ConnectionStrings__UniversityDb = 'Server=127.0.0.1,1437;Database=UniversityC;User Id=sa;Password=TU_CLAVE;Encrypt=True;TrustServerCertificate=True;'
dotnet tool restore; dotnet dotnet-ef database update   # aplica InitialCreate (incluye 5 estudiantes de prueba)
dotnet run --no-launch-profile --urls http://localhost:3003
```
Usar `127.0.0.1` y no `localhost`: Docker publica el puerto solo en IPv4 y `localhost` puede resolver a `::1` (timeout).
Todo en Docker: `docker compose up -d --build` (las migraciones se aplican antes con el paso anterior; el contenedor no las ejecuta).
Swagger (solo Development): `/swagger`. Centralizador: `UNIVERSITY_C_URL=http://localhost:3003/api` (o `http://university-c-api:8080/api` en la red Docker).

## Endpoints (`/api`)
`GET /` · `GET /learners` · `/learners/{id}` · `/learners/national-id/{doc}` · `/learners/registration/{code}` · `/learners/enrolled` ·
`/learners/graduated` · `/learners/verify/{code}` (404 si no existe; `IsValid` = estado `E`) · `/learners/term/{n}` ·
`/learners/degree/{name}` (insensible a mayúsculas) · `/learners/min-gpa/{gpa}` (inclusivo) · `/learners/summary` ·
`POST /learners` (201) · `PUT /learners/{id}` · `DELETE /learners/{id}` (204).
Errores: 400 validación, 404 inexistente, 409 matrícula/documento duplicado.
`summary` sin registros: contadores 0 y `AverageGpa: null`.

## Pruebas
`dotnet test ../university-c-api.Tests`. Con `UNIVERSITYC_TEST_DB` (cadena a una BD desechable, **se borra al terminar**) también prueba índices únicos y CHECK en SQL Server real.
