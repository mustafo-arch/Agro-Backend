import {
  Controller,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateReviewDto } from './dto/create-review.dto';

@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private service: ReviewsService) {}

  @Post()
  create(
    @CurrentUser() user,
    @Body() dto: CreateReviewDto,
  ) {
    return this.service.create(user, dto);
  }
}