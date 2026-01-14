<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Settings</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-list>
        <ion-item>
           <ion-label>
            <h2>Binance API Status</h2>
            <p v-if="store.isAuthenticated" class="success-text">Connected</p>
            <p v-else>Disconnected</p>
           </ion-label>
           <ion-icon :icon="checkmarkCircle" slot="end" color="success" v-if="store.isAuthenticated"></ion-icon>
        </ion-item>

        <ion-item button detail @click="handleLogout">
          <ion-label color="danger">Logout</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonIcon } from '@ionic/vue';
import { checkmarkCircle } from 'ionicons/icons';
import { useBinanceStore } from '@/stores/useBinanceStore';
import { useRouter } from 'vue-router';

const store = useBinanceStore();
const router = useRouter();

const handleLogout = () => {
    store.logout();
    router.replace('/login');
}
</script>

<style scoped>
.success-text {
    color: var(--ion-color-success);
}
</style>
