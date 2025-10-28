import type { NextConfig } from "next";

// Normalize basePath from env (set by CI): "" or "/repo-name"
const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const normalizedBasePath = (() => {
	const trimmed = rawBasePath.trim();
	if (!trimmed || trimmed === "/") return "";
	return `/${trimmed.replace(/^\/+|\/+$|^\/|\/$/g, "")}`;
})();

const nextConfig: NextConfig = {
	output: "export",
	basePath: normalizedBasePath || undefined,
	assetPrefix: normalizedBasePath ? `${normalizedBasePath}/` : undefined,
	images: { unoptimized: true },
	headers() {
		return Promise.resolve([
			{
				source: '/',
				headers: [
					{ key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
					{ key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
				],
			},
		]);
	},
};

export default nextConfig;
