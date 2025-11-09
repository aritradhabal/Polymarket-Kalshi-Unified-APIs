import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PolymarketService } from './polymarket/polymarket.service';
import { PolymarketController } from './polymarket/polymarket.controller';
import { PolymarketModule } from './polymarket/polymarket.module';

@Module({
  imports: [PolymarketModule],
  controllers: [AppController, PolymarketController],
  providers: [AppService, PolymarketService],
})
export class AppModule {}
