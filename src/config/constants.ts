import type { TierDefinition } from '../types/card.types'

export const GAME_SYSTEMS: Record<string, { name: string; aesthetic: string; cardTheme: string }> = {
	aof: { name: 'Age of Fantasy', aesthetic: 'dark fantasy', cardTheme: 'amber' },
	aofs: { name: 'AoF: Skirmish', aesthetic: 'dark fantasy', cardTheme: 'amber' },
	gf: { name: 'Grimdark Future', aesthetic: 'grimdark sci-fi', cardTheme: 'slate' },
	gff: { name: 'GF: Firefight', aesthetic: 'grimdark sci-fi', cardTheme: 'slate' }
}

export const OPR_API_BASE = 'https://army-forge.onepagerules.com/api/tts'
export const OPR_ARMY_BOOK_API = 'https://army-forge.onepagerules.com/api/army-books'

export const CARDS_PER_PRINT_PAGE = 8

export const ILLUSTRATION_ASPECT_RATIO = '16:9'
export const FRAME_ASPECT_RATIO = '2:3'
export const GEMINI_IMAGE_SIZE = '512px'

interface GeminiModelOption {
	id: string
	name: string
	priceHint: string
}

export const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-image-preview'
export const DEFAULT_TEXT_MODEL = 'gemini-2.5-flash-lite'

export const GEMINI_IMAGE_MODELS: GeminiModelOption[] = [
	{ id: 'gemini-3.1-flash-image-preview', name: 'Gemini 3.1 Flash Image', priceHint: '$0.045/img' },
	{ id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image', priceHint: '$0.039/img' },
	{ id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image', priceHint: '$0.134/img' }
]

export const GEMINI_TEXT_MODELS: GeminiModelOption[] = [
	{ id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', priceHint: '$0.10/$0.40 per 1M tok' },
	{ id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash-Lite', priceHint: '$0.05/$0.20 per 1M tok' },
	{ id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', priceHint: '$0.10/$0.40 per 1M tok' },
	{ id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', priceHint: '$0.30/$2.50 per 1M tok' },
	{ id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', priceHint: '$0.50/$3.00 per 1M tok' },
	{ id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', priceHint: '$1.25/$5.00 per 1M tok' },
	{ id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', priceHint: '$2.00/$12.00 per 1M tok' }
]

export interface EnvironmentPreset {
	id: string
	label: string
	category: string
	illustrationHint: string
	frameHint: string
}

export interface EnvironmentCategory {
	label: string
	presets: EnvironmentPreset[]
}

const AUTO_PRESET: EnvironmentPreset = { id: 'auto', label: 'Auto', category: '', illustrationHint: '', frameHint: '' }

export const ENVIRONMENT_PRESETS: EnvironmentPreset[] = [
	AUTO_PRESET,

	// Natural
	{ id: 'ancient-forest', label: 'Ancient Forest', category: 'Natural', illustrationHint: 'dense primordial forest with massive twisted trees and fog', frameHint: 'intertwined tree roots and branches, ivy tendrils, bark texture' },
	{ id: 'barren-desert', label: 'Barren Desert', category: 'Natural', illustrationHint: 'vast sun-scorched wasteland of cracked earth and sand dunes', frameHint: 'cracked dry earth, sandstone fragments, wind-carved rock' },
	{ id: 'frozen-tundra', label: 'Frozen Tundra', category: 'Natural', illustrationHint: 'bleak ice-swept plain with broken permafrost and blizzard', frameHint: 'ice crystal formations, cracked frost patterns, icicle clusters' },
	{ id: 'volcanic-badlands', label: 'Volcanic Badlands', category: 'Natural', illustrationHint: 'black basalt rock with rivers of molten lava and ash clouds', frameHint: 'cracked lava rock, ember glow, obsidian shards' },
	{ id: 'mountain-pass', label: 'Mountain Pass', category: 'Natural', illustrationHint: 'treacherous high-altitude pass between sheer cliff faces', frameHint: 'rough-hewn stone, crumbling cliff edge, raven silhouettes' },
	{ id: 'swamplands', label: 'Swamplands', category: 'Natural', illustrationHint: 'fetid waterlogged swamp with gnarled dead trees and bioluminescent algae', frameHint: 'twisted dead branches, hanging moss, murky water' },
	{ id: 'coastal-cliffs', label: 'Coastal Cliffs', category: 'Natural', illustrationHint: 'dramatic sea cliffs battered by a stormy ocean with crashing waves', frameHint: 'rope and anchor motifs, barnacle textures, crashing waves' },
	{ id: 'death-jungle', label: 'Death Jungle', category: 'Natural', illustrationHint: 'lethal alien jungle of enormous predatory plants and carnivorous vines', frameHint: 'carnivorous plant tendrils, alien leaf shapes, acid-drip texture' },

	// Urban & Ruins
	{ id: 'city-ruins', label: 'City Ruins', category: 'Urban & Ruins', illustrationHint: 'war-shattered urban district with collapsed buildings and rubble', frameHint: 'crumbling brick and concrete, iron rebar, barbed wire' },
	{ id: 'fortified-citadel', label: 'Fortified Citadel', category: 'Urban & Ruins', illustrationHint: 'massive stone-and-iron fortification with towering walls and battlements', frameHint: 'dressed stone blocks, iron rivets, crossed swords and shields' },
	{ id: 'underground-catacombs', label: 'Underground Catacombs', category: 'Urban & Ruins', illustrationHint: 'narrow stone tunnels with skulls mortared into the walls', frameHint: 'skull and bone patterns, archstone edges, iron chain links' },
	{ id: 'ancient-temple', label: 'Ancient Temple', category: 'Urban & Ruins', illustrationHint: 'monumental ruined temple with colossal idol statues and arcane script', frameHint: 'carved stone relief with idol faces, stone pillars, incense smoke' },
	{ id: 'abandoned-battlefield', label: 'Abandoned Battlefield', category: 'Urban & Ruins', illustrationHint: 'previous battle aftermath with broken siege weapons and cratered earth', frameHint: 'broken sword fragments, shattered shields, crumpled banners' },
	{ id: 'gothic-cathedral', label: 'Gothic Cathedral', category: 'Urban & Ruins', illustrationHint: 'bombed-out gothic cathedral with shattered spires and stained glass', frameHint: 'gothic arches, flying buttresses, cracked stained glass' },

	// Fantasy
	{ id: 'cursed-graveyard', label: 'Cursed Graveyard', category: 'Fantasy', illustrationHint: 'ancient cemetery under a sickly moon with crooked tombstones cracked open', frameHint: 'iron cemetery fence, skull and hourglass motifs, dead rose vines' },
	{ id: 'necropolis', label: 'Necropolis', category: 'Fantasy', illustrationHint: 'vast city of the dead with immense tomb-pyramids and bone-arched monuments', frameHint: 'bone architecture, hieroglyph strips, necrotic energy glow' },
	{ id: 'enchanted-forest', label: 'Enchanted Forest', category: 'Fantasy', illustrationHint: 'impossibly tall ancient forest where trees glow with inner silver light', frameHint: 'silver-veined leaves, spiral knotwork, moonstone gem motifs' },
	{ id: 'chaos-wastes', label: 'Chaos Wastes', category: 'Fantasy', illustrationHint: 'realm where reality is shredded, ground shifting between flesh crystal and flame', frameHint: 'warped melting border, mutation tentacles, iridescent corruption' },
	{ id: 'dwarven-hold', label: 'Dwarven Hold', category: 'Fantasy', illustrationHint: 'great carved hall deep within a mountain with forge fires and ancestor runes', frameHint: 'runic carved stone, geometric knotwork, anvil and hammer motifs' },
	{ id: 'realm-of-fire', label: 'Realm of Fire', category: 'Fantasy', illustrationHint: 'endless landscape of active volcanoes with obsidian plateaus and fire storms', frameHint: 'flame and ember border, obsidian shards, fire rune symbols' },
	{ id: 'realm-of-death', label: 'Realm of Death', category: 'Fantasy', illustrationHint: 'twilight underworld of grey dust with spirit processions and black spires', frameHint: 'hourglass and soul-chain border, amethyst gem accents, wailing faces' },
	{ id: 'realm-of-life', label: 'Realm of Life', category: 'Fantasy', illustrationHint: 'overgrown world of impossible fertility with trees the size of mountains', frameHint: 'massive leaf and root border, green life-energy veins, seed motifs' },
	{ id: 'corrupted-shrine', label: 'Corrupted Shrine', category: 'Fantasy', illustrationHint: 'once-holy site now desecrated with blasphemous sigils and dark rituals', frameHint: 'defaced religious architecture, cracked halos, candle wax and blood' },

	// Sci-Fi
	{ id: 'hive-city', label: 'Hive City', category: 'Sci-Fi', illustrationHint: 'cramped industrial corridors of a vast city-continent with toxic smog', frameHint: 'industrial pipes and rivets, exposed cables, hazard stripes' },
	{ id: 'forge-world', label: 'Forge World', category: 'Sci-Fi', illustrationHint: 'planet devoted to industry with factory spires and rivers of molten metal', frameHint: 'cog and gear patterns, hydraulic pistons, welding sparks' },
	{ id: 'tomb-world', label: 'Tomb World', category: 'Sci-Fi', illustrationHint: 'barren planet with vast buried complexes awakening, geometric pylons rising', frameHint: 'geometric living metal border, scarab motifs, green energy conduits' },
	{ id: 'space-station', label: 'Space Station', category: 'Sci-Fi', illustrationHint: 'interior of a vast orbital station with emergency red lighting and zero-gravity debris', frameHint: 'angular sci-fi panels, warning light strips, vacuum seal motifs' },
	{ id: 'alien-world', label: 'Alien World', category: 'Sci-Fi', illustrationHint: 'completely alien biosphere with purple sky, crystalline trees and floating rocks', frameHint: 'bioluminescent alien plant border, crystalline accents, alien symbols' },
	{ id: 'ruined-megacity', label: 'Ruined Megacity', category: 'Sci-Fi', illustrationHint: 'bombed-out futuristic gothic city with shattered spires and propaganda posters', frameHint: 'gothic arch border, eagle motifs, purity seals, damaged stone' },
	{ id: 'daemon-world', label: 'Daemon World', category: 'Sci-Fi', illustrationHint: 'world claimed by warp energy with flesh-textured ground and impossible architecture', frameHint: 'warp-corrupted melting border, chaos eye motifs, daemon face silhouettes' },
	{ id: 'ice-world', label: 'Ice World', category: 'Sci-Fi', illustrationHint: 'planet entirely encased in ice with vast cracked glaciers and frozen ruins', frameHint: 'ice shelf border, cryo-crystal formations, frozen pipe motifs' },

	// Extreme
	{ id: 'underwater-depths', label: 'Underwater Depths', category: 'Extreme', illustrationHint: 'crushing dark of a deep ocean with bioluminescent creatures and sunken ruins', frameHint: 'kelp and coral border, pressure hull portholes, abyssal darkness' },
	{ id: 'the-void', label: 'The Void', category: 'Extreme', illustrationHint: 'deep space battle across the hull of a dying battleship with a nebula behind', frameHint: 'void-black border with star-field, hull plate rivets, nebula wisps' },
	{ id: 'warp-rift', label: 'Warp Rift', category: 'Extreme', illustrationHint: 'tear in reality itself bleeding chaos energy with daemons clawing through', frameHint: 'reality-tear border bleeding color, screaming faces, chaos lightning' },
	{ id: 'toxic-wasteland', label: 'Toxic Wasteland', category: 'Extreme', illustrationHint: 'industrial apocalypse zone with yellow-green toxic fog and corroded pipelines', frameHint: 'corroded acid-eaten border, biohazard symbols, dripping toxic waste' },
	{ id: 'crashed-warship', label: 'Crashed Warship', category: 'Extreme', illustrationHint: 'city-sized warship crashed into a planet with broken hull sections and glowing reactors', frameHint: 'battleship hull plate border, gun barrel motifs, explosion blast marks' },
	{ id: 'cursed-battleground', label: 'Cursed Battleground', category: 'Extreme', illustrationHint: 'battlefield saturated with millennia of death where ghostly warriors re-fight eternally', frameHint: 'ghostly double-exposure border, chain and skull motifs, spectral glow' }
]

export const ENVIRONMENT_CATEGORIES: EnvironmentCategory[] = (() => {
	const map = new Map<string, EnvironmentPreset[]>()
	for (const preset of ENVIRONMENT_PRESETS) {
		if (!preset.category) continue
		const list = map.get(preset.category) ?? []
		list.push(preset)
		map.set(preset.category, list)
	}
	return [...map.entries()].map(([label, presets]) => ({ label, presets }))
})()

export const DEFAULT_ENVIRONMENT = 'auto'

export function getEnvironmentPreset(id: string): EnvironmentPreset {
	return ENVIRONMENT_PRESETS.find(p => p.id === id) ?? ENVIRONMENT_PRESETS[0]!
}

export const TIERS: TierDefinition[] = [
	{ name: 'Common', minCost: 0, maxCost: 50, color: '#8b8b8b', visualHint: 'simple, muted, plain, worn edges' },
	{ name: 'Uncommon', minCost: 51, maxCost: 100, color: '#4ade80', visualHint: 'slightly ornate, subtle green accents' },
	{ name: 'Rare', minCost: 101, maxCost: 200, color: '#60a5fa', visualHint: 'ornate, blue energy wisps, arcane runes' },
	{ name: 'Epic', minCost: 201, maxCost: 350, color: '#c084fc', visualHint: 'elaborate, dramatic purple energy, mystical aura' },
	{ name: 'Legendary', minCost: 351, maxCost: Infinity, color: '#fbbf24', visualHint: 'spectacular, radiant golden glow, divine light, maximum ornamentation' }
]

export function getTierForCost(cost: number): TierDefinition {
	return TIERS.find(t => cost >= t.minCost && cost <= t.maxCost) ?? TIERS[0] as TierDefinition
}

export const TRANSLATION_LANGUAGES = [
	{ code: 'es', name: 'Spanish' },
	{ code: 'fr', name: 'French' },
	{ code: 'de', name: 'German' },
	{ code: 'it', name: 'Italian' },
	{ code: 'pt', name: 'Portuguese' },
	{ code: 'ja', name: 'Japanese' },
	{ code: 'zh', name: 'Chinese' },
	{ code: 'ko', name: 'Korean' }
]
