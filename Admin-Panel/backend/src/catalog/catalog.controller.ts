import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private prisma: PrismaService) {}

  @Get('categories')
  @ApiOperation({ summary: 'List active job categories' })
  getCategories() {
    return this.prisma.category.findMany({
      where: { isActive: true, isService: false },
      orderBy: { nameEn: 'asc' },
    });
  }

  @Get('locations')
  @ApiOperation({ summary: 'List active locations (default Raigad)' })
  getLocations(@Query('district') district?: string) {
    return this.prisma.location.findMany({
      where: {
        isActive: true,
        ...(district ? { district } : {}),
      },
      orderBy: [{ district: 'asc' }, { taluka: 'asc' }],
    });
  }
}
