#!/usr/bin/env npx tsx
/**
 * Creates all 8 sport documents in a Prismic migration release with proper
 * EN→FR alternate language linking via masterLanguageDocument.
 *
 * The existing "Sport Pages" Write API release docs have no language link.
 * Run this script, then publish the resulting migration release and discard
 * the old "Sport Pages" release.
 *
 * Usage:
 *   PRISMIC_WRITE_TOKEN=<token> npx tsx scripts/link-sport-locales.ts
 */

import { createMigration, createWriteClient } from "@prismicio/client";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");

function writeToken(): string {
	const t = process.env.PRISMIC_WRITE_TOKEN?.trim();
	if (!t) throw new Error("Set PRISMIC_WRITE_TOKEN in your environment.");
	return t;
}

function repositoryName(): string {
	const raw = readFileSync(join(rootDir, "slicemachine.config.json"), "utf8");
	return (JSON.parse(raw) as { repositoryName: string }).repositoryName;
}

// ── Rich-text helpers ────────────────────────────────────────────────────────

type RB = { type: string; text: string; spans: never[] };
const h2 = (text: string): RB => ({ type: "heading2", text, spans: [] });
const h3 = (text: string): RB => ({ type: "heading3", text, spans: [] });
const p  = (text: string): RB => ({ type: "paragraph", text, spans: [] });
const li = (text: string): RB => ({ type: "list-item", text, spans: [] });

// ── Slice helpers ────────────────────────────────────────────────────────────

const textBlock = (body: RB[]) => ({
	id: `TextBlock$${randomUUID()}`,
	slice_type: "TextBlock",
	slice_label: null,
	variation: "default",
	version: "initial",
	primary: { body },
	items: [] as never[],
});

const videoEmbed = () => ({
	id: `VideoEmbed$${randomUUID()}`,
	slice_type: "VideoEmbed",
	slice_label: null,
	variation: "default",
	version: "initial",
	primary: { video: {} },
	items: [] as never[],
});

const imageGallery = () => ({
	id: `ImageGallery$${randomUUID()}`,
	slice_type: "ImageGallery",
	slice_label: null,
	variation: "default",
	version: "initial",
	primary: {},
	items: [] as never[],
});

// ── Document data ────────────────────────────────────────────────────────────

const EN_GAELIC_FOOTBALL = {
	type: "sport" as const,
	lang: "en-gb",
	uid: "gaelic-football",
	tags: [] as string[],
	data: {
		sport_name: "Gaelic Football",
		category_badge: "Ladies & Men",
		accent: "blue",
		description:
			"Ladies & Men teams competing in European GAA championships. Fast-paced, skillful, and exciting — the heartbeat of our club.",
		meta_title: "Gaelic Football · Paris Gaels GAA",
		meta_description:
			"Discover Gaelic football at Paris Gaels — one of Ireland's most iconic sports, played by our Ladies and Men's teams in the heart of Paris.",
		slices: [
			textBlock([
				h2("About Gaelic Football"),
				p("Gaelic football is one of Ireland's most beloved sports, combining elements of soccer and rugby into a unique and thrilling game. Played on a large grass pitch with 15 players per side, the objective is to score by kicking the ball over the crossbar between the H-shaped posts (1 point) or into the net below the crossbar (3 points)."),
				p("The sport dates back centuries in Ireland and remains one of the most popular amateur sports in the world. At Paris Gaels, both our Ladies and Men's teams carry this tradition to the heart of France, competing at the highest level of European Gaelic football."),
				p("Players must combine athleticism, skill, and tactical awareness. The game is fast-paced, physical, and endlessly exciting — making it one of the most entertaining sports to both play and watch."),
			]),
			videoEmbed(),
			textBlock([
				h2("Rules in France"),
				p("Gaelic football in France is governed by the Fédération Française de Football Gaélique (FFFG) under Gaelic Games Europe. The core mechanics mirror the Irish game, with adaptations for French facilities and the amateur club scene."),
				h3("Key Differences from Irish Rules"),
				li("Team size: 11-a-side standard (vs. 15 in Ireland); some regional tournaments use 9-a-side"),
				li("Pitch: standard soccer or rugby fields (~100m × 65m) rather than the full 145m × 90m Irish pitch"),
				li("Match duration: 2 × 30 min for official matches; 2 × 15 min for tournament rounds"),
				h3("Playing Rules"),
				li("4-Step Rule: carry the ball for up to 4 steps, then bounce or solo (drop-kick back to hand)"),
				li("No double-bounce: must alternate between bouncing and soloing"),
				li("Pick-up: use the foot to flick the ball to hand (men's); women may pick it up directly"),
				li("Hand-pass: must strike with fist or open palm — throwing is not permitted"),
				h3("Scoring"),
				li("Goal (3 pts): ball into the net under the crossbar"),
				li("Point (1 pt): ball over the crossbar between the uprights"),
				li("Scores written as Goals–Points (e.g. 2-10 = 16 total)"),
				h3("Contact"),
				li("Men's: shoulder-to-shoulder charges permitted; no tripping, jersey-pulling, or rugby tackling"),
				li("Women's: strictly non-contact — no shoulder charging or physical tackling"),
			]),
			textBlock([
				h2("Competition Structure in France"),
				h3("Regional Phase"),
				p("Clubs compete in regional leagues using a Tournament Series format: one-day events where teams play multiple 2 × 15-minute matches, with points awarded by rank. The two main zones are:"),
				li("Brittany Championship (Ligue Bretonne): the most active region, with D1, D2, and D3 divisions — clubs include Rennes, Liffré, and Nantes"),
				li("Federal Championship: covers the rest of France, split into sub-regions (Siroc for the south-east; separate groups for Paris, Bordeaux, and Toulouse)"),
				h3("French Championship Finals (June)"),
				p("The season culminates in the Finales du Championnat de France — a single day of national finals. Regional performance determines which division you enter. There are typically 4 men's divisions (D1–D4) and 1–2 women's divisions, so clubs of all levels compete for a national title."),
				h3("European Path"),
				li("Super 15: a dedicated 15-a-side tournament in May using full Irish rules on large pitches"),
				li("D1 and Super 15 winners qualify for the Pan-European Championships and European Premier Championship"),
				li("European Premier 15-a-side champions earn entry to the Leinster Junior Club Championship in Ireland"),
				h3("Representative Teams"),
				p("France fields a National Team (Équipe de France) and a Brittany Team (Sélection de Bretagne), competing at events such as the Euro Gaelic Games and the GAA World Games — next scheduled for July 2026 in Waterford, Ireland."),
			]),
			imageGallery(),
		],
	},
};

const FR_GAELIC_FOOTBALL = {
	type: "sport" as const,
	lang: "fr-fr",
	uid: "gaelic-football",
	tags: [] as string[],
	data: {
		sport_name: "Football Gaélique",
		category_badge: "Femmes & Hommes",
		accent: "blue",
		description:
			"Nos équipes féminines et masculines participent aux championnats GAA d'Europe. Un sport rapide, technique et passionnant — au cœur de notre club.",
		meta_title: "Football Gaélique · Paris Gaels GAA",
		meta_description:
			"Découvrez le football gaélique aux Paris Gaels — l'un des sports les plus emblématiques d'Irlande, pratiqué au cœur de Paris.",
		slices: [
			textBlock([
				h2("À propos du football gaélique"),
				p("Le football gaélique est l'un des sports les plus populaires d'Irlande, alliant des éléments du football et du rugby dans un jeu unique et spectaculaire. Pratiqué sur un grand terrain en herbe avec 15 joueurs par équipe, l'objectif est de marquer en shootant le ballon au-dessus de la barre transversale (1 point) ou dans le filet (3 points)."),
				p("Ce sport aux origines ancestrales reste l'un des sports amateurs les plus pratiqués au monde. Aux Paris Gaels, nos équipes féminines et masculines perpétuent cette tradition au cœur de la France, en participant aux plus grandes compétitions européennes de football gaélique."),
				p("Les joueurs doivent allier athlétisme, technique et sens tactique. Le jeu est rapide, physique et toujours captivant — l'un des sports les plus enthousiasmants à pratiquer comme à regarder."),
			]),
			videoEmbed(),
			textBlock([
				h2("Les règles en France"),
				p("Le football gaélique en France est régi par la Fédération Française de Football Gaélique (FFFG) sous l'égide de Gaelic Games Europe. Les mécaniques fondamentales du jeu sont identiques à la version irlandaise, avec des adaptations pour les installations françaises et le milieu amateur."),
				h3("Principales différences avec les règles irlandaises"),
				li("Nombre de joueurs : 11 contre 11 en France (contre 15 en Irlande) ; certains tournois régionaux jouent à 9 contre 9"),
				li("Terrain : terrains de football ou de rugby standards (~100m × 65m), au lieu des terrains irlandais de 145m × 90m"),
				li("Durée des matchs : 2 × 30 min pour les matchs officiels ; 2 × 15 min lors des journées de tournoi"),
				h3("Règles de jeu"),
				li("Règle des 4 pas : le porteur peut courir 4 pas maximum, puis doit faire rebondir le ballon ou le « solter » (le lâcher et le remettre en main d'un coup de pied)"),
				li("Pas de double rebond : rebond et solo doivent alterner"),
				li("Ramassage : le ballon doit être sorti du sol avec le pied (jeu masculin) ; les femmes peuvent le ramasser directement"),
				li("Passe de la main : frapper avec le poing ou la paume ouverte — tout lancer est interdit"),
				h3("Système de scores"),
				li("But (3 pts) : ballon dans le filet, sous la barre transversale"),
				li("Point (1 pt) : ballon au-dessus de la barre entre les poteaux"),
				li("Les scores s'écrivent Buts–Points (ex. 2-10 = 16 au total)"),
				h3("Contact"),
				li("Hommes : charges épaule contre épaule autorisées ; pas de croche-pieds, de tirage de maillot ni de plaquages"),
				li("Femmes : jeu strictement sans contact physique — aucune charge ni plaquage autorisé"),
			]),
			textBlock([
				h2("Structure des compétitions en France"),
				h3("Phase régionale"),
				p("Les clubs s'affrontent dans des ligues régionales selon un format en « série de tournois » : des journées rassemblant tous les clubs de la région pour plusieurs matchs courts (2 × 15 min), avec des points attribués selon le classement. Les deux principales zones sont :"),
				li("Championnat de Bretagne (Ligue Bretonne) : la région la plus active, avec plusieurs divisions (D1, D2, D3) — parmi les clubs : Rennes, Liffré et Nantes"),
				li("Championnat Fédéral : couvre le reste de la France, découpé en sous-régions (Siroc pour le sud-est ; groupes distincts pour Paris, Bordeaux et Toulouse)"),
				h3("Finales du Championnat de France (juin)"),
				p("La saison culmine avec les Finales du Championnat de France — une journée nationale de finales. Les résultats en ligue régionale déterminent la division dans laquelle chaque club évolue. Il y a généralement 4 divisions masculines (D1–D4) et 1 à 2 divisions féminines, permettant à tous les clubs de se battre pour un titre national."),
				h3("Parcours européen"),
				li("Super 15 : un tournoi dédié en mai avec les règles irlandaises complètes à 15 contre 15 sur grand terrain"),
				li("Les vainqueurs de la D1 et du Super 15 se qualifient pour les Pan-Euro Championships et l'European Premier Championship"),
				li("Le champion d'Europe Premier à 15 contre 15 obtient une place au Leinster Junior Club Championship en Irlande"),
				h3("Équipes représentatives"),
				p("La France aligne une équipe nationale (Équipe de France) et une équipe de Bretagne (Sélection de Bretagne), participant aux Euro Gaelic Games et aux Jeux mondiaux du GAA — prochaine édition prévue en juillet 2026 à Waterford, Irlande."),
			]),
			imageGallery(),
		],
	},
};

const EN_HURLING = {
	type: "sport" as const,
	lang: "en-gb",
	uid: "hurling",
	tags: [] as string[],
	data: {
		sport_name: "Hurling",
		category_badge: "Men",
		accent: "red",
		description: "One of the oldest and fastest field sports in the world. Experience the thrill of the sliotar and the clash of the ash.",
		meta_title: "Hurling · Paris Gaels GAA",
		meta_description: "Hurling at Paris Gaels — one of the world's oldest and fastest field sports, now thriving in the heart of Paris.",
		slices: [
			textBlock([
				h2("About Hurling"),
				p("Hurling is one of the oldest field sports in the world, with origins stretching back over 3,000 years in Irish mythology and history. It is widely considered the fastest field sport on grass, combining extraordinary skill, speed, and physicality into a spectacle unlike any other."),
				p("Players use a wooden stick called a hurley (camán) to strike a small leather ball called a sliotar. With lightning-fast strikes, aerial catches, and intense ground battles, the sport demands the highest levels of hand-eye coordination and athleticism."),
				p("At Paris Gaels, our men's hurling team carries this ancient tradition to the streets of Paris, competing in European leagues and welcoming players of all experience levels — from seasoned county players to complete beginners."),
			]),
			videoEmbed(),
			textBlock([
				h2("The Rules"),
				p("Hurling is played on a large rectangular grass pitch with 15 players per side over two 30-minute halves. Players use their hurley to hit the sliotar through the air or along the ground, or carry it on the bas (flat end) of the hurley for up to four steps."),
				h3("Scoring"),
				li("Point: sliotar struck over the crossbar (1 point)"),
				li("Goal: sliotar struck into the net below the crossbar (3 points)"),
				h3("Key Rules"),
				li("Players may catch the sliotar in the hand but cannot throw it"),
				li("The sliotar may be struck with the hurley in hand or directly off the ground"),
				li("Players may block or hook an opponent's hurley to prevent a strike"),
				li("Helmets are mandatory for all players in all grades"),
			]),
			textBlock([
				h2("Competition Structure in France"),
				p("Paris Gaels Hurling competes in the Europe GAA Championships, bringing together clubs from the UK, Germany, Belgium, the Netherlands, and beyond. The hurling season runs from spring through to the European Club Finals."),
				h3("Grades"),
				p("Competitions are split into Junior, Intermediate, and Senior grades, ensuring that players of every level can compete in a meaningful and enjoyable environment with fairly-matched opposition."),
				h3("A Growing Community"),
				p("Hurling in Paris is growing rapidly. The Paris Gaels hurling squad welcomes players of all experience levels — from those who grew up playing to those picking up a hurley for the very first time. Training is welcoming, well-organised, and open to all."),
			]),
			imageGallery(),
		],
	},
};

const FR_HURLING = {
	type: "sport" as const,
	lang: "fr-fr",
	uid: "hurling",
	tags: [] as string[],
	data: {
		sport_name: "Hurling",
		category_badge: "Hommes",
		accent: "red",
		description: "L'un des plus anciens et des plus rapides sports de plein air au monde. Vivez l'adrénaline du sliotar et le choc des camáns.",
		meta_title: "Hurling · Paris Gaels GAA",
		meta_description: "Le hurling aux Paris Gaels — l'un des sports de plein air les plus anciens et les plus rapides au monde, qui s'épanouit désormais au cœur de Paris.",
		slices: [
			textBlock([
				h2("À propos du hurling"),
				p("Le hurling est l'un des plus anciens sports de plein air au monde, avec des origines remontant à plus de 3 000 ans dans la mythologie et l'histoire irlandaises. Il est largement considéré comme le sport de plein air le plus rapide sur gazon, alliant compétences exceptionnelles, vitesse fulgurante et intensité physique."),
				p("Les joueurs utilisent un bâton en bois appelé hurley (camán) pour frapper une petite balle en cuir appelée sliotar. Avec des frappes à toute vitesse, des prises aériennes spectaculaires et des duels intenses au sol, le hurling est un spectacle d'une intensité incomparable."),
				p("Aux Paris Gaels, notre équipe masculine de hurling perpétue cette tradition ancestrale dans les rues de Paris, en participant aux ligues européennes et en accueillant des joueurs de tous niveaux."),
			]),
			videoEmbed(),
			textBlock([
				h2("Les règles"),
				p("Le hurling se joue sur un grand terrain rectangulaire en herbe avec 15 joueurs par équipe, en deux mi-temps de 30 minutes. Les joueurs utilisent leur hurley pour frapper le sliotar dans les airs ou au sol, ou le portent sur le bas (la partie plate) du hurley pendant quatre pas maximum."),
				h3("Système de points"),
				li("Point : sliotar frappé au-dessus de la barre transversale (1 point)"),
				li("But : sliotar frappé dans le filet en dessous de la barre (3 points)"),
				h3("Règles essentielles"),
				li("Les joueurs peuvent attraper le sliotar dans la main mais ne peuvent pas le lancer"),
				li("Le sliotar peut être frappé avec le hurley en main ou directement depuis le sol"),
				li("Les joueurs peuvent bloquer ou accrocher le hurley d'un adversaire"),
				li("Le port du casque est obligatoire pour tous les joueurs dans toutes les divisions"),
			]),
			textBlock([
				h2("La structure compétitive en France"),
				p("Les Paris Gaels de hurling participent aux Championnats GAA d'Europe, qui réunissent des clubs du Royaume-Uni, d'Allemagne, de Belgique, des Pays-Bas et d'ailleurs. La saison de hurling se déroule du printemps jusqu'aux finales européennes des clubs."),
				h3("Divisions"),
				p("Les compétitions sont réparties en niveaux Junior, Intermédiaire et Senior, garantissant à tous les joueurs de participer dans un environnement compétitif et équitable, avec des adversaires de niveau similaire."),
				h3("Une communauté en pleine croissance"),
				p("Le hurling à Paris est en pleine expansion. L'équipe de hurling des Paris Gaels accueille des joueurs de tous niveaux — des joueurs expérimentés aux débutants complets qui découvrent le sport pour la première fois."),
			]),
			imageGallery(),
		],
	},
};

const EN_CAMOGIE = {
	type: "sport" as const,
	lang: "en-gb",
	uid: "camogie",
	tags: [] as string[],
	data: {
		sport_name: "Camogie",
		category_badge: "Ladies",
		accent: "red",
		description: "The women's equivalent of hurling, combining speed, skill, and teamwork in one of Ireland's most treasured sports.",
		meta_title: "Camogie · Paris Gaels GAA",
		meta_description: "Paris Gaels Camogie — where the passion, skill, and tradition of Ireland's premier women's field sport comes alive in the French capital.",
		slices: [
			textBlock([
				h2("About Camogie"),
				p("Camogie is the women's version of hurling, sharing the same rich traditions, exhilarating pace, and technical demands while having its own distinct identity and governing body — the Camogie Association."),
				p("Like hurling, camogie is played with a hurley and sliotar on a large grass pitch. It demands a combination of physical fitness, hand-eye coordination, tactical awareness, and determination. The sport is as thrilling to play as it is to watch."),
				p("At Paris Gaels, our camogie team is a vibrant and welcoming community of players from Ireland, France, and across the world — united by a shared love of this remarkable sport."),
			]),
			videoEmbed(),
			textBlock([
				h2("The Rules"),
				p("Camogie follows rules very similar to hurling, with 15 players per side competing over two 30-minute halves on a full-size grass pitch with H-shaped goalposts."),
				h3("Scoring"),
				li("Point: sliotar struck over the crossbar (1 point)"),
				li("Goal: sliotar struck into the net (3 points)"),
				h3("Key Rules"),
				li("Players may not body-charge opponents"),
				li("Players may catch the sliotar but may not throw it"),
				li("Players may carry the sliotar on the hurley for up to four steps"),
				li("Sliding tackles are not permitted"),
			]),
			textBlock([
				h2("Competition Structure in France"),
				p("Paris Gaels Camogie competes within the Europe GAA framework, taking on clubs from across the UK, Europe, and beyond. The season typically runs from early spring through summer, with league fixtures building toward the European Club Championships."),
				h3("Inclusive for All Levels"),
				p("Paris Gaels welcomes camogie players of all abilities — from experienced county-level players to complete beginners picking up a hurley for the first time. Training sessions are structured to cater for every level."),
				h3("Community & Social"),
				p("Beyond the field, the Paris Gaels camogie community is a social hub for women passionate about Irish sport living in Paris. New members are always welcome and warmly received."),
			]),
			imageGallery(),
		],
	},
};

const FR_CAMOGIE = {
	type: "sport" as const,
	lang: "fr-fr",
	uid: "camogie",
	tags: [] as string[],
	data: {
		sport_name: "Camogie",
		category_badge: "Femmes",
		accent: "red",
		description: "L'équivalent féminin du hurling, alliant vitesse, technique et esprit d'équipe dans l'un des sports les plus précieux d'Irlande.",
		meta_title: "Camogie · Paris Gaels GAA",
		meta_description: "Le camogie aux Paris Gaels — la passion, la technique et la tradition du sport féminin irlandais au cœur de la capitale française.",
		slices: [
			textBlock([
				h2("À propos du camogie"),
				p("Le camogie est la version féminine du hurling. Il partage les mêmes riches traditions, la même cadence exaltante et les mêmes exigences techniques de son homologue masculin, tout en ayant sa propre identité et son propre organe directeur — la Camogie Association."),
				p("Comme le hurling, le camogie se joue avec un hurley et un sliotar sur un grand terrain en herbe. Il exige une combinaison de condition physique, de coordination, de sens tactique et de détermination."),
				p("Aux Paris Gaels, notre équipe de camogie est une communauté dynamique et accueillante de joueuses irlandaises, françaises et du monde entier — unies par l'amour de ce sport remarquable."),
			]),
			videoEmbed(),
			textBlock([
				h2("Les règles"),
				p("Le camogie suit des règles très similaires à celles du hurling, avec 15 joueuses par équipe en deux mi-temps de 30 minutes sur un terrain en herbe avec des poteaux en forme de H."),
				h3("Système de points"),
				li("Point : sliotar au-dessus de la barre transversale (1 point)"),
				li("But : sliotar dans le filet en dessous de la barre (3 points)"),
				h3("Règles essentielles"),
				li("Les joueuses ne peuvent pas charger leurs adversaires de l'épaule"),
				li("Les joueuses peuvent attraper le sliotar mais ne peuvent pas le lancer"),
				li("Les joueuses peuvent porter le sliotar sur le hurley pendant quatre pas maximum"),
				li("Les tacles glissés ne sont pas autorisés"),
			]),
			textBlock([
				h2("La structure compétitive en France"),
				p("Les Paris Gaels Camogie participent dans le cadre d'Europe GAA, affrontant des clubs du Royaume-Uni, d'Europe et d'ailleurs. La saison se déroule généralement du début du printemps jusqu'en été, avec des matchs de championnat menant aux Championnats de Club d'Europe."),
				h3("Inclusive pour tous les niveaux"),
				p("Les Paris Gaels accueillent des joueuses de camogie de tous niveaux — des joueuses expérimentées aux débutantes qui découvrent le hurley pour la première fois. Les séances d'entraînement sont adaptées à tous les niveaux."),
				h3("Sport et convivialité"),
				p("Au-delà du terrain, la communauté camogie des Paris Gaels est un véritable lieu de rencontre pour les femmes passionnées par le sport irlandais vivant à Paris. Les nouvelles membres sont toujours les bienvenues."),
			]),
			imageGallery(),
		],
	},
};

const EN_GAELIC_HANDBALL = {
	type: "sport" as const,
	lang: "en-gb",
	uid: "gaelic-handball",
	tags: [] as string[],
	data: {
		sport_name: "Gaelic Handball",
		category_badge: "Mixed",
		accent: "blue",
		description: "A dynamic racquet-less sport played against a wall. Quick reflexes, agility, and strategy come together in one of Ireland's four native Gaelic sports.",
		meta_title: "Gaelic Handball · Paris Gaels GAA",
		meta_description: "Gaelic handball at Paris Gaels — a fast-moving wall sport with deep Irish roots, open to players of all backgrounds in Paris.",
		slices: [
			textBlock([
				h2("About Gaelic Handball"),
				p("Gaelic handball is one of Ireland's four native Gaelic sports, governed by the GAA, and one of the few sports in the world played without a racquet or bat. Players use their bare hands to strike a small rubber ball against a wall, making it a pure test of reflexes, agility, and tactical thinking."),
				p("The sport has deep historical roots — it was one of the first sports to spread from Ireland to North America in the 19th century. Today it is played in several formats including 40×20 (the standard enclosed court), One Wall, and the traditional outdoor game."),
				p("Paris Gaels offers a welcoming introduction to this unique sport. One Wall handball is especially accessible, playable in parks and outdoor spaces across the city with minimal equipment."),
			]),
			videoEmbed(),
			textBlock([
				h2("The Rules"),
				p("Gaelic handball is typically played as singles (1v1) or doubles (2v2). The standard 40×20 court is an enclosed room; One Wall handball can be played outdoors against any suitable wall."),
				h3("How to Play"),
				li("Players alternate serving and returning the ball against the front wall"),
				li("The ball must hit the front wall on every shot"),
				li("A point is won when the opponent fails to return the ball before it bounces twice"),
				li("Games are typically played to 21 points, winning by 2 clear points"),
				h3("Key Rules"),
				li("On a serve, the ball must leave the hand before touching the front wall"),
				li("In doubles, players must alternate striking the ball"),
				li("Obstructions (hinders) result in the rally being replayed"),
			]),
			textBlock([
				h2("Competition Structure in France"),
				p("Gaelic handball is played across Europe under the Europe GAA umbrella, with Paris Gaels proudly representing France. Members participate in both 40×20 court handball and the more accessible One Wall format."),
				h3("European Competition"),
				p("Europe GAA organises handball competitions as part of its broader championship calendar, bringing players together from across the continent for singles and doubles events in both court formats."),
				h3("Accessible to All"),
				p("One of the great advantages of handball is its accessibility — minimal equipment is needed, and a game can be arranged with just a ball and a wall. Paris Gaels welcomes players of all levels to discover this fast and addictive sport."),
			]),
			imageGallery(),
		],
	},
};

const FR_GAELIC_HANDBALL = {
	type: "sport" as const,
	lang: "fr-fr",
	uid: "gaelic-handball",
	tags: [] as string[],
	data: {
		sport_name: "Handball Gaélique",
		category_badge: "Mixte",
		accent: "blue",
		description: "Un sport dynamique sans raquette, joué contre un mur. Réflexes vifs, agilité et stratégie se retrouvent dans ce jeu ancestral irlandais.",
		meta_title: "Handball Gaélique · Paris Gaels GAA",
		meta_description: "Le handball gaélique aux Paris Gaels — un sport de mur rapide aux profondes racines irlandaises, ouvert à tous les joueurs à Paris.",
		slices: [
			textBlock([
				h2("À propos du handball gaélique"),
				p("Le handball gaélique est l'un des quatre sports gaéliques natifs d'Irlande, gouverné par le GAA, et l'un des rares sports au monde pratiqué sans raquette ni batte. Les joueurs utilisent leurs mains pour frapper une petite balle en caoutchouc contre un mur, faisant de ce sport un test pur de réflexes, d'agilité et de tactique."),
				p("Ce sport a des racines historiques profondes — il fut l'un des premiers sports à se répandre d'Irlande vers l'Amérique du Nord au XIXe siècle. Aujourd'hui, il se pratique dans plusieurs formats : le 40×20 (le terrain standard), le One Wall, et le jeu traditionnel en extérieur."),
				p("Les Paris Gaels proposent une introduction chaleureuse à ce sport unique. Le One Wall est particulièrement accessible, pouvant se pratiquer dans les parcs et espaces extérieurs de Paris avec un équipement minimal."),
			]),
			videoEmbed(),
			textBlock([
				h2("Les règles"),
				p("Le handball gaélique se joue généralement en simple (1 contre 1) ou en double (2 contre 2). Le terrain standard 40×20 est une salle fermée avec quatre murs ; le One Wall peut se jouer en extérieur contre n'importe quel mur adapté."),
				h3("Comment jouer"),
				li("Les joueurs se relaient pour servir et renvoyer la balle contre le mur avant"),
				li("La balle doit toucher le mur avant à chaque frappe"),
				li("Un point est gagné quand l'adversaire ne parvient pas à renvoyer la balle avant qu'elle ne rebondisse deux fois"),
				li("Les parties se jouent généralement en 21 points, avec 2 points d'écart minimum"),
				h3("Règles essentielles"),
				li("Au service, la balle doit quitter la main avant de toucher le mur avant"),
				li("En double, les joueurs doivent alterner leurs frappes"),
				li("Les obstructions sont rejouées"),
			]),
			textBlock([
				h2("La structure compétitive en France"),
				p("Le handball gaélique est pratiqué à travers l'Europe sous l'égide d'Europe GAA, avec les Paris Gaels représentant fièrement la France. Les membres participent au handball sur terrain 40×20 ainsi qu'au format One Wall, plus accessible."),
				h3("Compétitions européennes"),
				p("Europe GAA organise des compétitions de handball dans le cadre de son calendrier de championnat, rassemblant des joueurs de tout le continent pour des épreuves en simple et en double dans les deux formats."),
				h3("Accessible à tous"),
				p("L'un des grands avantages du handball est son accessibilité — il faut très peu d'équipement, et les parties peuvent s'organiser avec juste une balle et un mur. Les Paris Gaels accueillent des joueurs de tous niveaux pour découvrir ce sport rapide et addictif."),
			]),
			imageGallery(),
		],
	},
};

// ── Existing doc IDs in the migration release ────────────────────────────────
const EN_IDS = {
	gaelicFootball: "ahW-5xEAACIAgxjC",
	hurling:        "ahW-6hEAACAAgxjH",
	camogie:        "ahW-7BEAACMAgxjM",
	gaelicHandball: "ahW-7hEAACAAgxjT",
} as const;

const FR_IDS = {
	gaelicFootball: "ahXDQBEAACAAgx76",
	hurling:        "ahXCSREAACMAgx2c",
	camogie:        "ahXCRxEAACAAgx2Y",
	gaelicHandball: "ahXCRREAACMAgx2S",
} as const;

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
	const migration = createMigration();

	// Update existing EN documents — their IDs are known immediately, so the
	// FR createDocument calls below can resolve masterLanguageDocument correctly.
	const enGF = migration.updateDocument(
		{ ...EN_GAELIC_FOOTBALL, id: EN_IDS.gaelicFootball } as never,
		"Gaelic Football",
	);
	const enHU = migration.updateDocument(
		{ ...EN_HURLING, id: EN_IDS.hurling } as never,
		"Hurling",
	);
	const enCA = migration.updateDocument(
		{ ...EN_CAMOGIE, id: EN_IDS.camogie } as never,
		"Camogie",
	);
	const enGH = migration.updateDocument(
		{ ...EN_GAELIC_HANDBALL, id: EN_IDS.gaelicHandball } as never,
		"Gaelic Handball",
	);

	// Update FR documents with full content (they were stub-created without content).
	migration.updateDocument(
		{ ...FR_GAELIC_FOOTBALL, id: FR_IDS.gaelicFootball } as never,
		"Football Gaélique",
	);
	migration.updateDocument(
		{ ...FR_HURLING, id: FR_IDS.hurling } as never,
		"Hurling (FR)",
	);
	migration.updateDocument(
		{ ...FR_CAMOGIE, id: FR_IDS.camogie } as never,
		"Camogie (FR)",
	);
	migration.updateDocument(
		{ ...FR_GAELIC_HANDBALL, id: FR_IDS.gaelicHandball } as never,
		"Handball Gaélique",
	);

	const client = createWriteClient(repositoryName(), { writeToken: writeToken() });

	console.log("Running migration — creating 8 linked sport documents…\n");

	await client.migrate(migration, {
		reporter: (ev) => {
			if (ev.type === "documents:creating") {
				const d = ev.data.document.document as { type: string; lang: string; uid?: string };
				console.log(`  [${ev.data.current}/${ev.data.total}] Creating ${d.type} ${d.lang} ${d.uid ?? ""}`);
			}
			if (ev.type === "documents:updating") {
				const d = ev.data.document.document as { type: string; lang: string; uid?: string };
				console.log(`  [${ev.data.current}/${ev.data.total}] Updating ${d.type} ${d.lang} ${d.uid ?? ""}`);
			}
		},
	});

	console.log("\nDone. A migration release now contains all 8 linked sport documents.");
	console.log("Next steps:");
	console.log("  1. Go to paris-gaels.prismic.io → Releases");
	console.log("  2. Publish the new migration release");
	console.log("  3. Delete or abandon the old 'Sport Pages' Write API release");
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
