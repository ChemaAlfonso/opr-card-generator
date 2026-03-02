<script setup lang="ts">
import { useApiKey } from '../composables/useApiKey'
import ApiKeyInput from '../components/ApiKeyInput.vue'

const { apiKey } = useApiKey()
</script>

<template>
	<section class="step">
		<ApiKeyInput v-model="apiKey" />
	</section>
</template>
