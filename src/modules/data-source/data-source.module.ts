import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSourceService } from './data-source.service';
import { DataSourceController } from './data-source.controller';
import { DataSource } from './entities/data-source.entity';
import { OpinionModule } from '../opinion/opinion.module';

@Module({
  imports: [TypeOrmModule.forFeature([DataSource]), OpinionModule],
  controllers: [DataSourceController],
  providers: [DataSourceService],
  exports: [DataSourceService],
})
export class DataSourceModule {}
