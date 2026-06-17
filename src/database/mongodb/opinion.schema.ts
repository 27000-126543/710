import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';
import { SourceTypeEnum } from '../../common/enums';

export type OpinionDocument = Opinion & Document<Types.ObjectId>;

@Schema({ collection: 'opinions', timestamps: true })
export class Opinion {
  _id: Types.ObjectId;

  @Prop({ type: String, required: true, index: true })
  title: string;

  @Prop({ type: String, required: true })
  content: string;

  @Prop({ type: Number, enum: SourceTypeEnum, required: true, index: true })
  sourceType: SourceTypeEnum;

  @Prop({ type: String, required: true })
  sourceName: string;

  @Prop({ type: String, required: true })
  sourceUrl: string;

  @Prop({ type: String })
  author: string;

  @Prop({ type: Date, required: true, index: true })
  publishTime: Date;

  @Prop({ type: String, index: true })
  regionCode: string;

  @Prop({ type: String })
  regionName: string;

  @Prop({ type: String })
  url: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  rawData: Record<string, unknown>;

  @Prop({ type: [String], default: [], index: true })
  keywords: string[];

  @Prop({ type: MongooseSchema.Types.ObjectId, index: true })
  topicId: Types.ObjectId;

  @Prop({ type: Date, required: true, default: Date.now, index: true })
  crawledAt: Date;
}

export const OpinionSchema = SchemaFactory.createForClass(Opinion);

OpinionSchema.index({ title: 'text', content: 'text' });
OpinionSchema.index({ publishTime: -1, sourceType: 1 });
