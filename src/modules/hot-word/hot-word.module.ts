import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HotWordService } from './hot-word.service';
import { HotWordController } from './hot-word.controller';
import { HotWord } from './entities/hot-word.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HotWord])],
  controllers: [HotWordController],
  providers: [HotWordService],
  exports: [HotWordService],
})
export class HotWordModule {}
