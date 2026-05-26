import dynamic from "next/dynamic";
import NewsShowcase from "./NewsShowcase";
import type { SliceZone } from "@prismicio/react";

export const components: Parameters<typeof SliceZone>[0]["components"] = {
	Hero: dynamic(() => import("./Hero")),
	StoryStats: dynamic(() => import("./StoryStats")),
	SportsGrid: dynamic(() => import("./SportsGrid")),
	TrainingLocations: dynamic(() => import("./TrainingLocations")),
	NewsShowcase,
	JoinBand: dynamic(() => import("./JoinBand")),
	TextBlock: dynamic(() => import("./TextBlock")),
	ImageHighlight: dynamic(() => import("./ImageHighlight")),
	VideoEmbed: dynamic(() => import("./VideoEmbed")),
	ImageGallery: dynamic(() => import("./ImageGallery")),
	CallToAction: dynamic(() => import("./CallToAction")),
};
