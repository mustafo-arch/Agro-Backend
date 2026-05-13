import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { LoadsModule } from './loads/loads.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MessagesModule } from './messages/messages.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AdminModule } from './admin/admin.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
     ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }), // 👈 SHU BO‘LISHI SHART
    AuthModule, LoadsModule,MessagesModule,ReviewsModule, AdminModule ,UsersModule ,OrdersModule ,NotificationsModule
  ],
})
export class AppModule {}