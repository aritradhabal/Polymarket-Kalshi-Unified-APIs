import { Controller, Get, Query } from '@nestjs/common';
import { PolymarketService } from './polymarket.service';
import { GetMarketsDto } from './dto/polymarket.dto';

@Controller('polymarket')
export class PolymarketController {
  constructor(private polymarketServer: PolymarketService) {}

  @Get('/markets')
  getMarkets(@Query() getMarketsDto: GetMarketsDto) {
    return this.polymarketServer.getMarkets(getMarketsDto);
  }
}
