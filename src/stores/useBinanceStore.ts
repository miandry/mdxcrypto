import { defineStore } from 'pinia';
import { ref } from 'vue';
import { BinanceService } from '@/services/binanceService';

export interface Order {
    id: string;
    type: 'BUY' | 'SELL';
    asset: string;
    amount: number;
    fiatAmount: number;
    counterparty: string;
    status: string;
    messages: Array<{ sender: string; text: string; time: string }>;
    created_at: Date;
}

export interface Ad {
    adNo: string;
    asset: string;
    fiatUnit: string;
    tradeType: 'BUY' | 'SELL';
    price: number;
    status: number; // 1: online, 2: offline
}

export const useBinanceStore = defineStore('binance', () => {
    // State
    const isAuthenticated = ref(false);
    const orders = ref<Order[]>([]);
    const ads = ref<Ad[]>([]);
    const apiKey = ref('');
    const apiSecret = ref('');
    let binanceService: BinanceService | null = null;

    // Actions
    const login = async (key: string, secret: string) => {
        try {
            binanceService = new BinanceService(key, secret);
            // Verify credentials with a signed request
            await binanceService.checkAccount();

            apiKey.value = key;
            apiSecret.value = secret;
            isAuthenticated.value = true;
            return true;
        } catch (error) {
            console.error('Login failed', error);
            return false;
        }
    };

    const logout = () => {
        isAuthenticated.value = false;
        apiKey.value = '';
        apiSecret.value = '';
        orders.value = [];
        ads.value = [];
        binanceService = null;
    };

    const fetchOrders = async (type: 'BUY' | 'SELL') => {
        if (!binanceService) return;
        try {
            const data = await binanceService.getOrderHistory(type);
            if (data && data.data) {
                const fetchedOrders = data.data.map((o: any) => ({
                    id: o.orderNumber,
                    type: o.tradeType,
                    asset: o.asset,
                    amount: parseFloat(o.amount),
                    fiatAmount: parseFloat(o.totalPrice),
                    counterparty: o.counterPartNickName,
                    status: o.orderStatus,
                    messages: [],
                    created_at: new Date(o.createTime)
                }));
                // Merge by ID
                fetchedOrders.forEach((newOrder: Order) => {
                    const idx = orders.value.findIndex(o => o.id === newOrder.id);
                    if (idx > -1) {
                        orders.value[idx] = { ...orders.value[idx], ...newOrder, messages: orders.value[idx].messages };
                    } else {
                        orders.value.push(newOrder);
                    }
                });
            }
        } catch (error) {
            console.error('Fetch orders failed', error);
        }
    };

    const fetchAds = async (asset: string, type: 'BUY' | 'SELL') => {
        if (!binanceService) return;
        try {
            const data = await binanceService.getMyAds(asset, type);
            if (data && data.data) {
                const fetchedAds = data.data.map((a: any) => ({
                    adNo: a.adNo,
                    asset: a.asset,
                    fiatUnit: a.fiatUnit,
                    tradeType: a.tradeType,
                    price: parseFloat(a.price),
                    status: a.status
                }));

                fetchedAds.forEach((newAd: Ad) => {
                    const idx = ads.value.findIndex(a => a.adNo === newAd.adNo);
                    if (idx > -1) {
                        ads.value[idx] = newAd;
                    } else {
                        ads.value.push(newAd);
                    }
                });
            }
        } catch (error) {
            console.error('Fetch ads failed', error);
        }
    };

    const updateAd = async (adNo: string, price?: number, status?: number) => {
        if (!binanceService) return;
        try {
            await binanceService.updateAd(adNo, price, status);
            // Refresh ads
            // This would fetch specifically the ad updated or refresh the list
        } catch (error) {
            console.error('Update ad failed', error);
        }
    };

    const fetchChat = async (orderId: string) => {
        if (!binanceService) return;
        try {
            const data = await binanceService.getChatHistory(orderId);
            if (data && data.data) {
                const order = orders.value.find(o => o.id === orderId);
                if (order) {
                    order.messages = data.data.map((m: any) => ({
                        sender: m.userName,
                        text: m.content,
                        time: new Date(m.createTime).toLocaleTimeString()
                    }));
                }
            }
        } catch (error) {
            console.error('Fetch chat failed', error);
        }
    };

    const confirmPayment = (orderId: string) => {
        // Implement real Binance confirm payment if available in API
    };

    const releaseAsset = (orderId: string) => {
        // Implement real Binance release asset if available in API
    };

    const sendMessage = (orderId: string, text: string) => {
        // Implement real Binance send message if available in API
    };

    const getStatusColor = (status: string) => {
        const s = status.toUpperCase();
        if (s.includes('PAID')) return 'success';
        if (s.includes('PENDING')) return 'warning';
        if (s.includes('COMPLETED') || s.includes('SUCCESS')) return 'medium';
        if (s.includes('CANCEL')) return 'danger';
        return 'medium';
    };

    return {
        isAuthenticated,
        orders,
        ads,
        login,
        logout,
        fetchOrders,
        fetchAds,
        updateAd,
        fetchChat,
        confirmPayment,
        releaseAsset,
        sendMessage,
        getStatusColor
    };
});
