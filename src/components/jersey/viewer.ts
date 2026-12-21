/**
 * The three.js side of the jersey preview. Loaded on demand (it pulls in
 * three), once the section is near the viewport.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { SLOT, TEXTURE_SIZE, buildJersey, fitLogo, type Face } from "./jersey";

/** The front texture is redrawn at this multiple of its size so logos stay sharp. */
const PRINT_SCALE = 2;
const MASK_SIZE = 320;

export type Print = { kind: "placeholder"; label: string; font: string } | { kind: "logo"; image: CanvasImageSource & { width: number; height: number }; white: boolean };

export type Viewer = {
	setPrint(print: Print): void;
	dispose(): void;
};

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error(`Could not load ${src}`));
		img.src = src;
	});
}

function faceGeometry(face: Face) {
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(face.positions, 3));
	g.setAttribute("uv", new THREE.BufferAttribute(face.uvs, 2));
	g.setIndex(new THREE.BufferAttribute(face.index, 1));
	g.computeVertexNormals();
	return g;
}

function shirtAlpha(front: HTMLImageElement) {
	const c = document.createElement("canvas");
	c.width = c.height = MASK_SIZE;
	const ctx = c.getContext("2d", { willReadFrequently: true })!;
	ctx.drawImage(front, 0, 0, MASK_SIZE, MASK_SIZE);
	const { data } = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
	const alpha = new Uint8Array(MASK_SIZE * MASK_SIZE);
	for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
	return alpha;
}

/** A logo recoloured white, as a single-colour print would be. */
function whitened(image: CanvasImageSource & { width: number; height: number }) {
	const c = document.createElement("canvas");
	c.width = image.width;
	c.height = image.height;
	const ctx = c.getContext("2d")!;
	ctx.drawImage(image, 0, 0, c.width, c.height);
	ctx.globalCompositeOperation = "source-in";
	ctx.fillStyle = "#fff";
	ctx.fillRect(0, 0, c.width, c.height);
	return c;
}

function drawPrint(ctx: CanvasRenderingContext2D, base: HTMLImageElement, print: Print) {
	const s = PRINT_SCALE;
	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	ctx.drawImage(base, 0, 0, TEXTURE_SIZE * s, TEXTURE_SIZE * s);
	if (print.kind === "logo") {
		const art = print.white ? whitened(print.image) : print.image;
		const r = fitLogo(print.image.width, print.image.height);
		ctx.drawImage(art, r.x * s, r.y * s, r.width * s, r.height * s);
		return;
	}
	// An empty slot: a dashed outline with the label, like a print proof.
	const inset = 6;
	ctx.save();
	ctx.strokeStyle = "rgba(255,255,255,0.6)";
	ctx.lineWidth = 2.5 * s;
	ctx.setLineDash([9 * s, 7 * s]);
	ctx.beginPath();
	ctx.roundRect((SLOT.x + inset) * s, (SLOT.y + inset) * s, (SLOT.width - 2 * inset) * s, (SLOT.height - 2 * inset) * s, 10 * s);
	ctx.stroke();
	ctx.fillStyle = "rgba(255,255,255,0.92)";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const label = print.label.toUpperCase();
	let size = 44 * s;
	const maxWidth = (SLOT.width - 44) * s;
	ctx.font = `900 ${size}px ${print.font}`;
	const measured = ctx.measureText(label).width;
	if (measured > maxWidth) {
		size *= maxWidth / measured;
		ctx.font = `900 ${size}px ${print.font}`;
	}
	ctx.fillText(label, (SLOT.x + SLOT.width / 2) * s, (SLOT.y + SLOT.height / 2 + 2) * s);
	ctx.restore();
}

export async function createViewer(container: HTMLElement, print: Print, onReady: () => void): Promise<Viewer> {
	const [frontImg, backImg] = await Promise.all([loadImage("/jersey/front.webp"), loadImage("/jersey/back.webp")]);

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.domElement.style.display = "block";
	renderer.domElement.style.width = "100%";
	renderer.domElement.style.height = "100%";
	container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
	scene.add(camera);

	// The shots already carry their studio lighting, so the light travels with the
	// camera: whichever side faces you is lit as it was photographed.
	scene.add(new THREE.AmbientLight(0xffffff, 1.55));
	const key = new THREE.DirectionalLight(0xffffff, 1.9);
	key.position.set(-1.5, 2, 4);
	camera.add(key);
	camera.add(key.target);
	key.target.position.set(0, 0, -1);

	// Front: the shot redrawn with whatever is in the sponsor slot.
	const printCanvas = document.createElement("canvas");
	printCanvas.width = printCanvas.height = TEXTURE_SIZE * PRINT_SCALE;
	const printCtx = printCanvas.getContext("2d")!;
	drawPrint(printCtx, frontImg, print);
	const frontTexture = new THREE.CanvasTexture(printCanvas);
	const backTexture = new THREE.Texture(backImg);
	backTexture.needsUpdate = true;
	const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
	for (const t of [frontTexture, backTexture]) {
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = anisotropy;
	}

	const { front, back, hem } = buildJersey(shirtAlpha(frontImg), MASK_SIZE, MASK_SIZE, { size: 2, step: 2 });
	const material = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0 });
	const shirt = new THREE.Group();
	shirt.add(new THREE.Mesh(faceGeometry(front), material(frontTexture)));
	shirt.add(new THREE.Mesh(faceGeometry(back), material(backTexture)));
	// The inside of the shirt, glimpsed through the hem.
	const inside = new THREE.BufferGeometry();
	inside.setAttribute("position", new THREE.BufferAttribute(hem.positions, 3));
	inside.setIndex(new THREE.BufferAttribute(hem.index, 1));
	shirt.add(new THREE.Mesh(inside, new THREE.MeshBasicMaterial({ color: 0x05081a, side: THREE.DoubleSide })));
	// The shirt's outline isn't centred in its shot; centre the body on the orbit.
	const box = new THREE.Box3().setFromObject(shirt);
	const centre = box.getCenter(new THREE.Vector3());
	shirt.position.set(-centre.x, -centre.y, 0);
	scene.add(shirt);
	const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);

	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enableZoom = false;
	controls.enablePan = false;
	controls.enableDamping = true;
	controls.dampingFactor = 0.08;
	controls.rotateSpeed = 0.7;
	controls.minPolarAngle = Math.PI / 2 - 0.45;
	controls.maxPolarAngle = Math.PI / 2 + 0.3;
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	controls.autoRotate = !reducedMotion;
	controls.autoRotateSpeed = 2.4;
	// Let a vertical swipe scroll the page; a sideways one turns the shirt.
	renderer.domElement.style.touchAction = "pan-y";

	let resume: ReturnType<typeof setTimeout> | undefined;
	controls.addEventListener("start", () => {
		controls.autoRotate = false;
		clearTimeout(resume);
	});
	controls.addEventListener("end", () => {
		if (reducedMotion) return;
		resume = setTimeout(() => (controls.autoRotate = true), 4000);
	});

	const fit = () => {
		const { clientWidth: w, clientHeight: h } = container;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
		// Far enough that the shirt fits both ways, whichever way it is turned.
		const margin = 1.06;
		const distance = Math.max((half.y * margin) / tan, (Math.max(half.x, 0.6) * margin) / (tan * camera.aspect)) + half.z * 2;
		const dir = camera.position.lengthSq() ? camera.position.clone().normalize() : new THREE.Vector3(Math.sin(-0.35), 0.08, Math.cos(-0.35)).normalize();
		camera.position.copy(dir.multiplyScalar(distance));
		camera.updateProjectionMatrix();
		controls.update();
	};
	fit();
	const resizeObserver = new ResizeObserver(fit);
	resizeObserver.observe(container);

	// Only animate while on screen.
	const tick = () => {
		controls.update();
		renderer.render(scene, camera);
	};
	const visibility = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? tick : null));
	visibility.observe(container);
	renderer.render(scene, camera);
	onReady();

	return {
		setPrint(next) {
			drawPrint(printCtx, frontImg, next);
			frontTexture.needsUpdate = true;
		},
		dispose() {
			clearTimeout(resume);
			visibility.disconnect();
			resizeObserver.disconnect();
			renderer.setAnimationLoop(null);
			controls.dispose();
			shirt.traverse((o) => {
				if (o instanceof THREE.Mesh) {
					o.geometry.dispose();
					o.material.dispose();
				}
			});
			frontTexture.dispose();
			backTexture.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		},
	};
}

/**
 * Prepare an uploaded logo: decode it, lift out a white background and trim
 * the margins.
 */
export async function readLogo(file: File): Promise<HTMLCanvasElement> {
	const url = URL.createObjectURL(file);
	try {
		const img = await loadImage(url);
		// SVGs without a size report 0; give them room to rasterise crisply.
		const w0 = img.naturalWidth || 1200, h0 = img.naturalHeight || 600;
		const k = Math.min(1, 1600 / Math.max(w0, h0));
		const c = document.createElement("canvas");
		c.width = Math.max(1, Math.round(w0 * k));
		c.height = Math.max(1, Math.round(h0 * k));
		const ctx = c.getContext("2d", { willReadFrequently: true })!;
		ctx.drawImage(img, 0, 0, c.width, c.height);
		const data = ctx.getImageData(0, 0, c.width, c.height);
		knockOutWhite(data);
		ctx.putImageData(data, 0, 0);
		return trimmed(c);
	} finally {
		URL.revokeObjectURL(url);
	}
}

/**
 * A logo supplied on white (a JPEG, say) has no transparency of its own. Lift
 * the white out, as a print would: white and greys become see-through (keeping
 * dark text's anti-aliasing clean on the shirt), saturated colours stay solid.
 */
function knockOutWhite(image: ImageData) {
	const { data } = image;
	for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return;
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i], g = data[i + 1], b = data[i + 2];
		const lo = Math.min(r, g, b), hi = Math.max(r, g, b);
		const alpha = Math.min(1, (255 - lo) / 255 + ((hi - lo) / 255) * 2);
		if (alpha <= 0.02) {
			data[i + 3] = 0;
			continue;
		}
		for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round(255 - (255 - data[i + c]) / alpha)));
		data[i + 3] = Math.round(alpha * 255);
	}
}

/** Crop away transparent margins so the logo fills the slot. */
function trimmed(c: HTMLCanvasElement) {
	const ctx = c.getContext("2d", { willReadFrequently: true })!;
	const { data } = ctx.getImageData(0, 0, c.width, c.height);
	let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
	for (let y = 0; y < c.height; y++)
		for (let x = 0; x < c.width; x++)
			if (data[(y * c.width + x) * 4 + 3] > 16) {
				if (x < x0) x0 = x;
				if (x > x1) x1 = x;
				if (y < y0) y0 = y;
				if (y > y1) y1 = y;
			}
	if (x1 < 0) return c;
	const out = document.createElement("canvas");
	out.width = x1 - x0 + 1;
	out.height = y1 - y0 + 1;
	out.getContext("2d")!.drawImage(c, -x0, -y0);
	return out;
}
