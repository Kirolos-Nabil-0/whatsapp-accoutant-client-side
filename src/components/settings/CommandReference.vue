<template>
  <ion-card class="command-card">
    <ion-card-header>
      <ion-card-title class="section-title">أوامر واتساب</ion-card-title>
    </ion-card-header>
    <ion-accordion-group>
      <ion-accordion v-for="cmd in commands" :key="cmd.command" :value="cmd.command">
        <ion-item slot="header">
          <ion-label>
            <h3 class="cmd-name">{{ cmd.label }}</h3>
            <p class="cmd-desc">{{ cmd.description }}</p>
          </ion-label>
        </ion-item>
        <ion-list slot="content" class="cmd-content">
          <ion-item lines="none">
            <ion-label>
              <ion-note class="cmd-label">الصيغة:</ion-note>
              <code class="wa-mono">{{ cmd.syntax }}</code>
            </ion-label>
          </ion-item>
          <ion-item v-if="cmd.example" lines="none">
            <ion-label>
              <ion-note class="cmd-label">مثال:</ion-note>
              <code class="wa-mono">{{ cmd.example }}</code>
            </ion-label>
          </ion-item>
        </ion-list>
      </ion-accordion>
    </ion-accordion-group>
  </ion-card>
</template>

<script setup lang="ts">
import { IonCard, IonCardHeader, IonCardTitle, IonAccordionGroup, IonAccordion, IonItem, IonLabel, IonList, IonNote } from '@ionic/vue'

const commands = [
  {
    command: 'debit',
    label: 'تسجيل دين (عليه)',
    description: 'تسجيل مبلغ على العميل',
    syntax: 'عليه [المبلغ] [ملاحظة]',
    example: 'عليه 500 فاتورة شحن'
  },
  {
    command: 'credit',
    label: 'تسجيل رصيد (له)',
    description: 'تسجيل مبلغ للعميل',
    syntax: 'له [المبلغ] [ملاحظة]',
    example: 'له 200 إرجاع بضاعة'
  },
  {
    command: 'payment_in',
    label: 'تسجيل دفعة (تم دفع)',
    description: 'تسجيل دفعة من العميل',
    syntax: 'تم دفع [المبلغ] [ملاحظة]',
    example: 'تم دفع 300'
  },
  {
    command: 'payment_out',
    label: 'تسجيل تحويل (تم تحويل)',
    description: 'تسجيل تحويل للعميل',
    syntax: 'تم تحويل [المبلغ] [ملاحظة]',
    example: 'تم تحويل 100 فودافون كاش'
  },
  {
    command: 'balance',
    label: 'الرصيد',
    description: 'عرض رصيد العميل',
    syntax: 'الرصيد',
    example: 'الرصيد'
  },
  {
    command: 'history',
    label: 'كشف حساب',
    description: 'عرض سجل المعاملات',
    syntax: 'كشف حساب',
    example: 'كشف حساب'
  }
]
</script>

<style scoped>
.command-card {
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-lg);
  box-shadow: var(--wa-shadow-sm);
  margin: 0 0 var(--wa-space-6);
}

.command-card ion-card-header {
  padding-bottom: 0;
}

.section-title {
  font-size: var(--wa-text-lg);
  font-weight: var(--wa-font-bold);
}

.cmd-name {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-semibold);
  color: var(--wa-text-primary);
}

.cmd-desc {
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
}

.cmd-content {
  --background: var(--wa-surface-secondary);
  padding: 0;
}

.cmd-content ion-item {
  --background: transparent;
  --padding-start: var(--wa-space-4);
  --min-height: auto;
}

.cmd-label {
  display: block;
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-semibold);
  margin-bottom: var(--wa-space-1);
}

code {
  font-size: var(--wa-text-sm);
  color: var(--wa-primary);
  background: var(--wa-surface);
  padding: var(--wa-space-2) var(--wa-space-3);
  border-radius: var(--wa-radius-sm);
  display: block;
}
</style>
