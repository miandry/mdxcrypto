<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Secure Login</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="login-container">
        <h1>MDXCrypto</h1>
        <p>Private P2P Manager 1212</p>
        
        <ion-item>
          <ion-label position="stacked">API Key</ion-label>
          <ion-input v-model="apiKey" type="password" placeholder="Enter Mock API Key"></ion-input>
        </ion-item>

        <ion-item>
          <ion-label position="stacked">API Secret</ion-label>
          <ion-input v-model="apiSecret" type="password" placeholder="Enter Mock API Secret"></ion-input>
        </ion-item>

        <ion-button expand="block" class="ion-margin-top" @click="handleLogin">
          Authenticate
        </ion-button>
        
        <p class="hint">Note: This is a demo. Use any non-empty strings.</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonItem, IonLabel, IonButton, toastController } from '@ionic/vue';
import { useBinanceStore } from '@/stores/useBinanceStore';

const apiKey = ref('');
const apiSecret = ref('');
const store = useBinanceStore();
const router = useRouter();

const handleLogin = async () => {
  if (!apiKey.value || !apiSecret.value) {
    const toast = await toastController.create({
      message: 'Please enter both credentials.',
      duration: 2000,
      color: 'warning'
    });
    return toast.present();
  }
  console.log(apiKey.value +'   ' +apiSecret.value);
  const success = await store.login(apiKey.value, apiSecret.value);
  if (success) {
    router.replace('/tabs/tab1');
  } else {
     const toast = await toastController.create({
      message: 'Authentication failed.',
      duration: 2000,
      color: 'danger'
    });
    toast.present();
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  max-width: 400px;
  margin: 0 auto;
  text-align: center;
}

h1 {
  font-weight: 700;
  color: var(--ion-color-primary);
}

.hint {
  font-size: 0.8rem;
  color: var(--ion-color-medium);
  margin-top: 20px;
}
</style>
