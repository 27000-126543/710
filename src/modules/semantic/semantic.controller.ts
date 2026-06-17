import {
  Controller,
  Post,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SemanticService } from './semantic.service';
import { AnalyzeTextDto } from './dto/analyze-text.dto';
import { BatchAnalyzeDto } from './dto/batch-analyze.dto';

@ApiTags('语义分析')
@Controller('semantic')
export class SemanticController {
  constructor(private readonly semanticService: SemanticService) {}

  @Post('analyze')
  @ApiOperation({ summary: '文本语义分析' })
  @ApiResponse({
    status: 200,
    description: '分析成功',
  })
  analyze(@Body() analyzeTextDto: AnalyzeTextDto) {
    return this.semanticService.analyzeText(analyzeTextDto.text, analyzeTextDto.options);
  }

  @Post('batch-analyze')
  @ApiOperation({ summary: '批量文本语义分析' })
  @ApiResponse({
    status: 200,
    description: '批量分析成功',
  })
  batchAnalyze(@Body() batchAnalyzeDto: BatchAnalyzeDto) {
    return this.semanticService.batchAnalyze(batchAnalyzeDto);
  }
}
