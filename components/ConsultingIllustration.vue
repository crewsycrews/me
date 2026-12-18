<script setup lang="ts">
defineProps<{ scene: "booking" | "network" }>();

const { isRussian } = useSiteLocale();
</script>

<template>
  <svg
    class="illustration"
    viewBox="0 0 360 240"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="1.5"
    aria-hidden="true"
  >
    <g v-if="scene === 'booking'">
      <!-- Confirmation on the client's phone -->
      <rect x="17" y="16" width="116" height="208" rx="18" fill="#141514" />
      <path d="M60 26h30M59 213h32" stroke-width="3" />
      <path d="M47 47a7 7 0 0 0 8 9 7 7 0 1 1-8-9Z" />
      <text x="86" y="59" class="muted">22:00</text>
      <g class="accent">
        <circle cx="75" cy="106" r="22" fill="currentColor" fill-opacity=".08" />
        <path d="m65 106 7 7 14-15" stroke-width="2.5" />
      </g>
      <text x="75" y="157">{{ isRussian ? "Завтра" : "Tomorrow" }}</text>
      <text x="75" y="182" class="accent time">10:00</text>

      <!-- The same slot in the stylist's calendar -->
      <path class="accent" d="M133 143h44m-5-5 5 5-5 5" />
      <circle cx="133" cy="143" r="3" class="accent" fill="currentColor" />
      <rect x="184" y="42" width="160" height="158" rx="12" fill="#141514" />
      <path d="M184 81h160M206 35v14m116-14v14" />
      <text x="264" y="68">{{ isRussian ? "Расписание" : "Schedule" }}</text>
      <text x="221" y="115" class="muted">09:00</text>
      <text x="221" y="181" class="muted">11:00</text>
      <path d="M260 110h57m-57 66h42" stroke-opacity=".5" stroke-width="4" />
      <g class="accent">
        <rect x="191" y="128" width="146" height="30" rx="5" fill="currentColor" fill-opacity=".09" stroke-opacity=".45" />
        <text x="221" y="148">10:00</text>
        <text x="293" y="148">{{ isRussian ? "Стрижка" : "Haircut" }}</text>
      </g>
    </g>

    <g v-else>
      <!-- One switch serving two isolated networks -->
      <path d="M108 43l12-18h120l12 18" />
      <rect x="108" y="43" width="144" height="36" rx="5" fill="#141514" />
      <rect v-for="i in 6" :key="i" :x="103 + i * 16" y="55" width="10" height="10" rx="1" />
      <path class="accent" d="M225 60h1m8 0h1" stroke-width="3" />
      <path class="accent" d="M140 79v16a9 9 0 0 1-9 9H88a9 9 0 0 0-9 9v14" />
      <path d="M220 79v16a9 9 0 0 0 9 9h43a9 9 0 0 1 9 9v14" />
      <circle cx="140" cy="79" r="3" class="accent" fill="currentColor" />
      <circle cx="220" cy="79" r="3" fill="currentColor" />
      <g class="accent">
        <path d="M50 154a43 43 0 0 1 58 0m-49 10a30 30 0 0 1 40 0m-31 10a17 17 0 0 1 22 0" stroke-width="2.5" />
        <circle cx="79" cy="184" r="3" fill="currentColor" />
        <text x="79" y="217">{{ isRussian ? "Гостевой Wi-Fi" : "Guest Wi-Fi" }}</text>
      </g>
      <path d="M180 104v32m0 54v31" stroke-dasharray="3 6" stroke-opacity=".55" />
      <rect x="168" y="156" width="24" height="19" rx="3" />
      <path d="M173 156v-6a7 7 0 0 1 14 0v6m-7 8v4" />
      <rect x="250" y="139" width="62" height="38" rx="4" fill="#141514" />
      <path d="M281 177v10m-13 0h26m-44-18h62" />
      <text x="281" y="217">{{ isRussian ? "Рабочая сеть" : "Staff network" }}</text>
    </g>
  </svg>
</template>

<style scoped>
.illustration {
  width: 100%;
  max-width: 24rem;
  color: #91968a;
  background: radial-gradient(circle, rgb(255 255 255 / 0.1) 0.8px, transparent 1px) center / 16px 16px;
}
text {
  stroke: none;
  fill: #e4e6df;
  text-anchor: middle;
  font-size: 16px;
}
.muted {
  fill: #a4a99e;
}
.accent {
  color: #d4ef99;
}
.accent text,
text.accent {
  fill: currentColor;
}
.time {
  font-size: 22px;
}
</style>
