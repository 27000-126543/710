import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WarningService } from './warning.service';
import { WarningController } from './warning.controller';
import { Warning } from './entities/warning.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Warning])],
  controllers: [WarningController],
  providers: [WarningService],
  exports: [WarningService],
})
export class WarningModule {}
