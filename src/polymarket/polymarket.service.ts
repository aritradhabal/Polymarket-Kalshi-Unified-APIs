import { Injectable } from '@nestjs/common';
import { GetMarketsDto, MarketStatus } from './dto/polymarket.dto';
import axios, { AxiosResponse } from 'axios';
import qs from 'qs';

@Injectable()
export class PolymarketService {
  async getMarkets(getMarketsDto: GetMarketsDto) {
    const {
      market_slug,
      event_slug,
      condition_id,
      status,
      min_volume,
      tags,
      limit,
      offset,
    } = getMarketsDto;

    let marketStatus: boolean | null = null;
    if (status === MarketStatus.OPEN) marketStatus = false;
    if (status === MarketStatus.CLOSED) marketStatus = true;

    const BASE_URL = 'https://gamma-api.polymarket.com';

    const isRecord = (v: unknown): v is Record<string, unknown> =>
      typeof v === 'object' && v !== null;
    const isArray = (v: unknown): v is unknown[] => Array.isArray(v);
    const normalizeParam = (
      value: string | string[] | null | undefined,
    ): string[] => {
      if (Array.isArray(value)) {
        return value.filter(
          (entry): entry is string => typeof entry === 'string',
        );
      }
      return typeof value === 'string' ? [value] : [];
    };
    const resForMarketSlug = await axios.get<unknown>(`${BASE_URL}/markets`, {
      params: {
        slug: market_slug,
        condition_ids: condition_id,
        volume_num_min: min_volume,
        limit,
        offset,
        include_tag: true,
        closed: marketStatus,
      },
    });

    let resForEventSlug: AxiosResponse<unknown> | undefined;
    let result: Array<Record<string, unknown>> = [];

    if (event_slug) {
      const allowedSlugs = normalizeParam(market_slug).map((slug) =>
        slug.toLowerCase(),
      );
      const allowedTags = normalizeParam(tags).map((tag) => tag.toLowerCase());
      const allowedConditionIds = normalizeParam(condition_id).map((id) =>
        id.toLowerCase(),
      );
      resForEventSlug = await axios.get<unknown>(`${BASE_URL}/events`, {
        params: {
          slug: event_slug,
          limit,
          // offset,
          // closed: marketStatus, TODO: closed doesn't work on polymarket's api
        },
        paramsSerializer: (params) =>
          qs.stringify(params, { arrayFormat: 'repeat' }),
      });

      const dataUnknown = resForEventSlug.data;

      if (isArray(dataUnknown)) {
        const events = dataUnknown.filter(isRecord);

        const marketsArray: Record<string, unknown>[] = events.flatMap(
          (item) => {
            const tagsUnknown = item['tags'];
            const tagLabels = isArray(tagsUnknown)
              ? tagsUnknown
                  .filter(isRecord)
                  .map((t) =>
                    typeof t['label'] === 'string' ? t['label'] : null,
                  )
                  .filter((v): v is string => v !== null)
              : [];

            const marketsUnknown = item['markets'];
            return isArray(marketsUnknown)
              ? marketsUnknown
                  .filter(isRecord)
                  .map((m) => ({ ...m, tags: tagLabels }))
              : [];
          },
        );

        const filteredMarketsArray = marketsArray
          .map((m) => {
            const clobTokenIds = JSON.parse(
              m.clobTokenIds as string,
            ) as string[];
            const outcomes = JSON.parse(m.outcomes as string) as string[];
            const outcomePrices = (
              JSON.parse(m.outcomePrices as string) as string[]
            ).map((v: string) => Number(v));

            const winningIndex = outcomePrices.indexOf(1);
            let winning_side: { id: string; label: string } | null = null;
            if (winningIndex !== -1) {
              winning_side = {
                id: clobTokenIds[winningIndex],
                label: outcomes[winningIndex],
              };
            }

            return {
              market_slug: m.slug,
              title: m.question,
              condition_id: m.conditionId,
              start_time: Number(
                Math.floor(new Date(m.startDate as string).getTime() / 1000),
              ),
              end_time: Number(
                Math.floor(new Date(m.endDate as string).getTime() / 1000),
              ),
              completed_time: m.closed
                ? Number(
                    Math.floor(
                      new Date(m.closedTime as string).getTime() / 1000,
                    ),
                  )
                : null,
              close_time: m.closed
                ? Number(
                    Math.floor(
                      new Date(m.closedTime as string).getTime() / 1000,
                    ),
                  )
                : null,
              tags: m.tags,
              volume_1_week: Number(m.volume1wkClob),
              volume_1_month: Number(m.volume1moClob),
              volume_1_year: Number(m.volume1yrClob),
              volume_total: Number(m.volumeClob),
              resolution_source: m.resolutionSource,
              image: m.image,
              side_a: {
                id: clobTokenIds[0],
                label: outcomes[0],
              },
              side_b: {
                id: clobTokenIds[1],
                label: outcomes[1],
              },
              winning_side,
              status: m.closed ? MarketStatus.CLOSED : MarketStatus.OPEN,
            };
          })
          .filter(
            (m) =>
              m.volume_total >= (min_volume ?? 0) &&
              (status == null ||
                m.status ===
                  (marketStatus ? MarketStatus.CLOSED : MarketStatus.OPEN)) &&
              (allowedSlugs.length === 0 ||
                allowedSlugs.includes(m.market_slug as string)) &&
              (allowedTags.length === 0 ||
                (Array.isArray(m.tags) &&
                  m.tags.some((t: { label: string }) =>
                    allowedTags.includes(t.label),
                  ))) &&
              (allowedConditionIds.length === 0 ||
                allowedConditionIds.includes(m.condition_id as string)),
          );
        result = filteredMarketsArray.slice(offset, offset + limit);
      }
    }

    return result;
  }
}
