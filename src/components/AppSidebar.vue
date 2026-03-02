<script setup lang="ts">
import { Settings, Library, Layers, Menu, PanelLeftClose, Github } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useSidebarState } from '../composables/useSidebarState'

const router = useRouter()
const { collapsed, toggle, collapse, isMobile } = useSidebarState()

router.afterEach(() => {
	if (isMobile()) collapse()
})
</script>

<template>
	<aside class="sidebar" :class="{ collapsed }">
		<div class="sidebar-brand">
			<span class="brand-icon">{{ collapsed ? 'O' : 'OPR' }}</span>
			<span v-if="!collapsed" class="brand-text">Card Generator</span>
		</div>

		<nav class="sidebar-nav">
			<router-link to="/settings" class="nav-item">
				<Settings :size="20" />
				<span v-if="!collapsed" class="nav-label">Settings</span>
			</router-link>
			<router-link to="/library" class="nav-item">
				<Library :size="20" />
				<span v-if="!collapsed" class="nav-label">My Library</span>
			</router-link>
			<router-link to="/deck" class="nav-item">
				<Layers :size="20" />
				<span v-if="!collapsed" class="nav-label">Deck</span>
			</router-link>
		</nav>

		<a
			href="https://github.com/ChemaAlfonso/opr-card-generator"
			target="_blank"
			rel="noopener noreferrer"
			class="sidebar-github"
		>
			<Github :size="16" />
			<span v-if="!collapsed" class="nav-label">GitHub</span>
		</a>

		<button class="sidebar-toggle" @click="toggle">
			<PanelLeftClose v-if="!collapsed" :size="20" />
			<Menu v-else :size="20" />
		</button>
	</aside>

	<div v-if="!collapsed && isMobile()" class="sidebar-backdrop" @click="collapse" />
</template>

<style scoped>
.sidebar {
	position: fixed;
	top: 0;
	left: 0;
	bottom: 0;
	width: 240px;
	background: #16161a;
	border-right: 1px solid #2a2a30;
	display: flex;
	flex-direction: column;
	z-index: 40;
	transition: width 0.2s ease;
}

.sidebar.collapsed {
	width: 56px;
}

.sidebar-brand {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 20px 16px;
	border-bottom: 1px solid #2a2a30;
	min-height: 24px;
	overflow: hidden;
}

.collapsed .sidebar-brand {
	justify-content: center;
	padding: 20px 0;
}

.collapsed .nav-item {
	justify-content: center;
	padding-left: 0;
	padding-right: 0;
	border-left: none;
}

.brand-icon {
	font-weight: 800;
	font-size: 16px;
	background: linear-gradient(135deg, #d4a832, #8b6914);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	letter-spacing: 1px;
	flex-shrink: 0;
}

.brand-text {
	font-size: 14px;
	font-weight: 600;
	color: #e4e4e7;
	white-space: nowrap;
}

.sidebar-nav {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 4px;
	padding: 12px 8px;
}

.nav-item {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 12px;
	border-radius: 8px;
	color: #9ca3af;
	text-decoration: none;
	font-size: 14px;
	font-weight: 500;
	transition: background 0.15s, color 0.15s;
	border-left: 3px solid transparent;
}

.nav-item:hover {
	background: rgba(255, 255, 255, 0.05);
	color: #e4e4e7;
}

.nav-item.router-link-active {
	color: #d4a832;
	background: rgba(212, 168, 50, 0.08);
	border-left-color: #d4a832;
}

.nav-label {
	white-space: nowrap;
}

.sidebar-github {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 16px;
	color: #6b7280;
	text-decoration: none;
	font-size: 13px;
	transition: color 0.15s;
}

.collapsed .sidebar-github {
	justify-content: center;
	padding: 10px 0;
}

.sidebar-github:hover {
	color: #e4e4e7;
}

.sidebar-toggle {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 14px;
	border: none;
	background: none;
	color: #6b7280;
	cursor: pointer;
	border-top: 1px solid #2a2a30;
	transition: color 0.15s;
}

.sidebar-toggle:hover {
	color: #e4e4e7;
}

.sidebar-backdrop {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 35;
}

@media (max-width: 767px) {
	.sidebar {
		z-index: 50;
	}

	.sidebar.collapsed {
		width: 56px;
	}
}
</style>
