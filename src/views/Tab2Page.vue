<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>My Ads management</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Ads</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-list>
        <ion-list-header>
          <ion-label>Active Advertisements</ion-label>
        </ion-list-header>
        
        <ion-item v-for="ad in store.ads" :key="ad.adNo">
          <ion-label>
            <h2>{{ ad.asset }} / {{ ad.fiatUnit }} ({{ ad.tradeType }})</h2>
            <p>Price: {{ ad.price }} | No: {{ ad.adNo }}</p>
          </ion-label>
          <ion-toggle 
            slot="end" 
            :checked="ad.status === 1" 
            @ionChange="toggleAd(ad, $event)">
          </ion-toggle>
        </ion-item>

        <div v-if="store.ads.length === 0" class="ion-padding ion-text-center">
            <p>No ads found.</p>
        </div>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonToggle } from '@ionic/vue';
import { useBinanceStore } from '@/stores/useBinanceStore';

const store = useBinanceStore();

onMounted(async () => {
    // Example: fetch USDT ads. Real app would have selectors.
    await store.fetchAds('USDT', 'BUY');
    await store.fetchAds('USDT', 'SELL');
});

const toggleAd = async (ad: any, event: any) => {
    const newStatus = event.detail.checked ? 1 : 2;
    await store.updateAd(ad.adNo, undefined, newStatus);
};
</script>
