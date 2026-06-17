import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OpinionService } from './opinion.service';
import { OpinionController } from './opinion.controller';
import { Opinion, OpinionSchema } from '../../database/mongodb/opinion.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Opinion.name, schema: OpinionSchema }])],
  controllers: [OpinionController],
  providers: [OpinionService],
  exports: [OpinionService],
})
export class OpinionModule {}
