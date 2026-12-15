import { BadRequestException, Controller, Get, Param } from '@nestjs/common';
import { UniversitiesService } from './universities.service';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly service: UniversitiesService) {}

  @Get('students')
  findAll() {
    return this.service.findAll();
  }

  @Get(':university/students')
  findByUniversity(@Param('university') university: string) {
    return this.service.findByUniversity(this.valid(university));
  }

  @Get(':university/students/:enrolment')
  findOne(@Param('university') university: string, @Param('enrolment') enrolment: string) {
    return this.service.findOne(this.valid(university), enrolment.trim());
  }

  private valid(university: string): string {
    if (!/^[ABC]$/i.test(university)) throw new BadRequestException('La universidad debe ser A, B o C');
    return university;
  }
}
