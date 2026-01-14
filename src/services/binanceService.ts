import axios from 'axios';
import CryptoJS from 'crypto-js';

const BASE_URL = import.meta.env.DEV ? '/binance' : 'https://api.binance.com';

export class BinanceService {
    private apiKey: string;
    private apiSecret: string;

    constructor(apiKey: string, apiSecret: string) {
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    private sign(queryString: string): string {
        return CryptoJS.HmacSHA256(queryString, this.apiSecret).toString(CryptoJS.enc.Hex);
    }

    private async request(method: 'GET' | 'POST', endpoint: string, params: Record<string, any> = {}, isPublic = false) {
        if (!isPublic && (!this.apiKey || !this.apiSecret)) throw new Error('Credentials missing');

        const timestamp = Date.now();
        const queryParams = { ...params };

        if (!isPublic) {
            queryParams.timestamp = timestamp;
            queryParams.recvWindow = 60000; // 60s window for time drift
        }

        let queryString = Object.keys(queryParams)
            .map((key) => `${key}=${encodeURIComponent(queryParams[key])}`)
            .join('&');

        let url = `${BASE_URL}${endpoint}`;

        if (!isPublic) {
            const signature = this.sign(queryString);
            queryString += `&signature=${signature}`;
        }

        if (queryString) {
            url += `?${queryString}`;
        }

        try {
            const response = await axios({
                method,
                url,
                headers: isPublic ? {} : {
                    'X-MBX-APIKEY': this.apiKey,
                    'Content-Type': 'application/json'
                }
            });
            return response.data;
        } catch (error: any) {
            console.error(`Binance API Error [${endpoint}]:`, error.response?.data || error.message);
            throw error;
        }
    }

    /**
   * Ping Binance to check connectivity (Public)
   */
    async ping() {
        return this.request('GET', '/api/v3/ping', {}, true);
    }

    /**
     * Check account status (Signed) - Good for login verification
     */
    async checkAccount() {
        return this.request('GET', '/api/v3/account');
    }

    // --- P2P Endpoints ---

    /**
     * Get User Order History
     * Note: Actual endpoint may vary based on Binance updates.
     */
    async getOrderHistory(tradeType: 'BUY' | 'SELL', startTimestamp?: number, endTimestamp?: number) {
        const params: any = { tradeType };
        if (startTimestamp) params.startTimestamp = startTimestamp;
        if (endTimestamp) params.endTimestamp = endTimestamp;

        return this.request('GET', '/sapi/v1/c2c/orderMatch/listUserOrderHistory', params);
    }

    /**
     * Get specific order detail
     */
    async getOrderDetail(orderNumber: string) {
        return this.request('GET', '/sapi/v1/c2c/orderMatch/getUserOrderDetail', { orderNumber });
    }

    /**
     * Fetch Chat History (Ad-hoc implementation based on common needs)
     * This endpoint might not be public in standard docs, but provided here as structure.
     */
    async getChatHistory(orderNumber: string, page = 1) {
        // Hypothetical endpoint
        return this.request('GET', '/sapi/v1/c2c/chat/retrieveHistory', { orderNumber, page, rows: 50 });
    }

    /**
     * Get My Ads (Merchant)
     * Using searching by own user might be required if no direct 'list-my-ads' endpoint exists publicly.
     */
    async getMyAds(asset: string, tradeType: 'BUY' | 'SELL') {
        // NOTE: This is the generic ads search. To find *my* ads specifically, 
        // one often filters the returned list or uses a merchant-specific endpoint if available.
        // For this sample, we assume a direct listing endpoint or we search.
        return this.request('POST', '/sapi/v1/c2c/ads/search', {
            asset,
            tradeType,
            page: 1,
            rows: 20
            // publisherType: 'merchant' // if applicable
        });
    }

    /**
     * Edit Ad Status or Price
     * @param adNo 
     * @param price 
     * @param status 1: online, 2: offline
     */
    async updateAd(adNo: string, price?: number, status?: number) {
        const params: any = { adNo };
        if (price) params.price = price;
        if (status) params.status = status; // Check specific integer maps for Binance

        return this.request('POST', '/sapi/v1/c2c/ads/update', params);
    }
}
