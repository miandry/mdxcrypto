<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/tab1"></ion-back-button>
        </ion-buttons>
        <ion-title>Order #{{ orderId }}</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding" v-if="order">
      <div class="order-summary card-bg">
        <h2>{{ order.type === 'BUY' ? 'Buying' : 'Selling' }} {{ order.amount }} {{ order.asset }}</h2>
        <p class="fiat-amount">{{ order.fiatAmount }} USD</p>
        <ion-chip :color="store.getStatusColor(order.status)">{{ order.status }}</ion-chip>
        <p class="counterparty">Counterparty: <strong>{{ order.counterparty }}</strong></p>
      </div>

      <div class="chat-container">
        <ion-list lines="none">
          <ion-item v-for="(msg, idx) in order.messages" :key="idx">
            <div class="chat-bubble" :class="{ 'me': msg.sender === 'Me', 'them': msg.sender !== 'Me' }">
               <small class="chat-sender">{{ msg.sender }}</small>
               <p>{{ msg.text }}</p>
               <small class="chat-time">{{ msg.time }}</small>
            </div>
          </ion-item>
        </ion-list>
      </div>

    </ion-content>

    <ion-footer>
      <ion-toolbar>
        <div class="chat-input ion-padding-horizontal">
             <ion-input v-model="newMessage" placeholder="Type a message..." @keyup.enter="sendMsg"></ion-input>
             <ion-button fill="clear" @click="sendMsg">
                <ion-icon :icon="send"></ion-icon>
             </ion-button>
        </div>
        
        <!-- Action Buttons -->
        <div class="action-buttons ion-padding" v-if="order">
            <template v-if="order.type === 'SELL'">
                 <ion-button v-if="order.status === 'PAID'" expand="block" color="success" @click="release">
                    Confirm Payment & Release
                 </ion-button>
                 <ion-button v-else-if="order.status === 'PENDING'" expand="block" color="medium" disabled>
                    Waiting for Payment
                 </ion-button>
            </template>
            
             <template v-if="order.type === 'BUY'">
                 <ion-button v-if="order.status === 'PENDING'" expand="block" color="primary" @click="markPaid">
                    Transferred, Notify Seller
                 </ion-button>
            </template>
        </div>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonFooter, IonList, IonItem, IonInput, IonButton, IonIcon, IonChip, alertController } from '@ionic/vue';
import { send } from 'ionicons/icons';
import { useBinanceStore } from '@/stores/useBinanceStore';

const route = useRoute();
const store = useBinanceStore();
const orderId = route.params.id as string;
const newMessage = ref('');
let chatInterval: any = null;

const order = computed(() => store.orders.find(o => o.id === orderId));

onMounted(async () => {
    await store.fetchChat(orderId);
    // Poll for new messages every 5 seconds
    chatInterval = setInterval(() => store.fetchChat(orderId), 5000);
});

onUnmounted(() => {
    if (chatInterval) clearInterval(chatInterval);
});

const sendMsg = () => {
    if(!newMessage.value.trim()) return;
    store.sendMessage(orderId, newMessage.value);
    newMessage.value = '';
};

const release = async () => {
    const alert = await alertController.create({
        header: 'Confirm Release',
        message: 'Have you absolutely confirmed receipt of the correct amount in your bank account?',
        buttons: [
            { text: 'Cancel', role: 'cancel' },
            { 
                text: 'RELEASE', 
                role: 'confirm',
                handler: () => {
                    store.releaseAsset(orderId);
                }
            }
        ]
    });
    await alert.present();
};

const markPaid = () => {
    store.confirmPayment(orderId);
};
</script>

<style scoped>
.card-bg {
    background: var(--ion-color-light);
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 20px;
}
.fiat-amount {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--ion-color-success);
}
.chat-container {
    max-height: 400px; /* Adjust as needed */
    overflow-y: auto;
    padding-bottom: 20px;
}
.chat-bubble {
    padding: 10px 14px;
    border-radius: 16px;
    margin: 4px 0;
    max-width: 80%;
    position: relative;
    display: flex;
    flex-direction: column;
}
.chat-bubble.me {
    background: var(--ion-color-primary);
    color: white;
    margin-left: auto;
    border-bottom-right-radius: 2px;
}
.chat-bubble.them {
    background: var(--ion-color-light-shade);
    margin-right: auto;
    border-bottom-left-radius: 2px;
}
.chat-sender {
    font-size: 0.7em;
    opacity: 0.8;
    margin-bottom: 2px;
}
.chat-time {
    font-size: 0.65em;
    opacity: 0.7;
    align-self: flex-end;
    margin-top: 5px;
}
.chat-input {
    display: flex;
    align-items: center;
    border-top: 1px solid var(--ion-color-light-shade);
}
</style>
