<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Active Orders</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Orders</ion-title>
        </ion-toolbar>
      </ion-header>
    
      <ion-list v-if="store.orders.length > 0">
        <ion-item v-for="order in store.orders" :key="order.id" button @click="openOrder(order.id)">
          <ion-label>
            <h2>{{ order.type }} {{ order.asset }} - {{ order.status }}</h2>
            <p>Amount: {{ order.amount }} {{ order.asset }} ({{ order.fiatAmount }} Fiat)</p>
            <p>Counterparty: {{ order.counterparty }}</p>
          </ion-label>
          <ion-badge :color="getStatusColor(order.status)" slot="end">{{ order.status }}</ion-badge>
        </ion-item>
      </ion-list>
      
      <div v-else class="ion-padding ion-text-center">
        <p>No active orders.</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonBadge, IonButton } from '@ionic/vue';
import { useBinanceStore } from '@/stores/useBinanceStore';
import { useRouter } from 'vue-router';

import { onMounted } from 'vue';

const store = useBinanceStore();
const router = useRouter();

onMounted(async () => {
    await store.fetchOrders('BUY');
    await store.fetchOrders('SELL');
});

const getStatusColor = (status: string) => {
  const s = status.toUpperCase();
  if (s.includes('PAID')) return 'success';
  if (s.includes('PENDING')) return 'warning';
  if (s.includes('COMPLETED') || s.includes('SUCCESS')) return 'medium';
  if (s.includes('CANCEL')) return 'danger';
  return 'medium';
};

const openOrder = (id: string) => {
  router.push(`/order/${id}`);
};
</script>
