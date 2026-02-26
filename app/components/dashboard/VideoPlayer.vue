<template>
  <div class="video-player-wrapper" ref="wrapperRef">
    <video ref="videoRef" :src="src" class="plyr-video">
      <source :src="src" type="video/mp4" />
    </video>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  src: string
  poster?: string
  currentTime?: number
}>()

const emit = defineEmits<{
  timeupdate: [time: number]
  play: []
  pause: []
}>()

const videoRef = ref<HTMLVideoElement>()
const wrapperRef = ref<HTMLDivElement>()
let player: any = null

onMounted(async () => {
  if (!videoRef.value) return

  const Plyr = (await import('plyr')).default

  player = new Plyr(videoRef.value, {
    controls: ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'settings', 'fullscreen'],
    settings: ['speed'],
    speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
  })

  player.on('timeupdate', () => {
    emit('timeupdate', player.currentTime)
  })

  player.on('play', () => emit('play'))
  player.on('pause', () => emit('pause'))
})

watch(() => props.currentTime, (time) => {
  if (player && time !== undefined) {
    player.currentTime = time
  }
})

function seekTo(seconds: number) {
  if (player) {
    player.currentTime = seconds
    player.play()
  }
}

onUnmounted(() => {
  player?.destroy()
})

defineExpose({ seekTo })
</script>

<style lang="scss">
@import 'plyr/dist/plyr.css';

.video-player-wrapper {
  border-radius: 12px;
  overflow: hidden;
  background: #000;

  .plyr {
    --plyr-color-main: #6366f1;
    --plyr-video-background: #000;
  }
}
</style>
