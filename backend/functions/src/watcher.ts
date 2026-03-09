import * as functions from 'firebase-functions';
import { PubSub } from '@google-cloud/pubsub';
import axios from 'axios';

const pubSubClient = new PubSub();
const TOPIC_NAME = 'raw-market-events';

// Example: Every 5 minutes, check CoinGecko for top crypto movements
export const cryptoWatcher = functions.pubsub
    .schedule('every 5 minutes')
    .onRun(async (context) => {
        try {
            // 1. Poll the API (CoinGecko example - in production use an API Key)
            const response = await axios.get(
                'https://api.coingecko.com/api/v3/coins/markets',
                {
                    params: {
                        vs_currency: 'usd',
                        order: 'market_cap_desc',
                        per_page: 20,
                        page: 1,
                        sparkline: false,
                    },
                }
            );

            const assets = response.data;

            // 2. Filter for triggers (e.g., movement > 5% in 24h as a proxy for 5m if real-time webhooks aren't available)
            const significantMovers = assets.filter((asset: any) =>
                Math.abs(asset.price_change_percentage_24h) >= 5
            );

            // 3. Publish to Event Bus if trigger hit
            for (const asset of significantMovers) {
                const payload = {
                    source: 'coingecko',
                    type: 'price_movement',
                    assetId: asset.id,
                    symbol: asset.symbol,
                    currentPrice: asset.current_price,
                    changePercentage: asset.price_change_percentage_24h,
                    timestamp: Date.now(),
                };

                const dataBuffer = Buffer.from(JSON.stringify(payload));
                const messageId = await pubSubClient.topic(TOPIC_NAME).publishMessage({ data: dataBuffer });

                console.log(`Published ${asset.id} movement event with ID: ${messageId}`);
            }
        } catch (error) {
            console.error('Error in cryptoWatcher:', error);
        }
        return null;
    });
