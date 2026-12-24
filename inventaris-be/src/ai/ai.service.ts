import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ParsedProduct } from './interfaces/parsed-product.interface.js';

interface GeminiResponse {
    candidates?: {
        content?: {
            parts?: { text?: string }[];
        };
    }[];
}

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);
    private readonly apiKey: string | undefined;
    private readonly model: string;

    constructor(private readonly config: ConfigService) {
        this.apiKey = this.config.get<string>('GEMINI_API_KEY');
        this.model =
            this.config.get<string>('GEMINI_MODEL') ?? 'gemini-3.5-flash-lite';
    }

    async parseProduct(text: string): Promise<ParsedProduct> {
        if (!this.apiKey) {
            throw new BadGatewayException('GEMINI_API_KEY belum diset di server');
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

        const systemPrompt = `Kamu adalah asisten yang mengubah kalimat bebas berbahasa Indonesia menjadi data produk inventaris toko terstruktur.
Balas HANYA dengan JSON, tanpa teks lain, dengan bentuk persis:
{"name": string, "sku": string atau null, "price": number atau null, "stock": number atau null, "minStock": number atau null, "categoryName": string atau null}
Aturan:
- price dalam rupiah bulat tanpa titik/koma (contoh: "5 ribu" -> 5000, "15rb" -> 15000).
- stock dan minStock adalah bilangan bulat >= 0.
- Jika tidak disebutkan, isi null.`;

        let response: Response;
        try {
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemPrompt }],
                    },
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text }],
                        },
                    ],
                    generationConfig: {
                        responseMimeType: 'application/json',
                        temperature: 0,
                    },
                }),
            });
        } catch (err) {
            this.logger.error(
                'Gagal menghubungi Gemini API',
                err instanceof Error ? err.stack : err,
            );
            throw new BadGatewayException('Gagal menghubungi layanan AI');
        }

        if (!response.ok) {
            const errBody = await response.text();
            this.logger.error(`Gemini API merespons status ${response.status}: ${errBody}`);
            throw new BadGatewayException(
                'Layanan AI sedang bermasalah, coba lagi nanti',
            );
        }

        const body = (await response.json()) as GeminiResponse;
        const rawContent = body.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawContent) {
            throw new BadGatewayException('Layanan AI tidak mengembalikan hasil');
        }

        return this.normalize(rawContent, text);
    }

    private normalize(rawContent: string, fallbackName: string): ParsedProduct {
        let parsed: Record<string, unknown>;
        try {
            parsed = JSON.parse(rawContent) as Record<string, unknown>;
        } catch {
            this.logger.warn(`Gemini membalas JSON tidak valid: ${rawContent}`);
            throw new BadGatewayException(
                'Layanan AI membalas format yang tidak terduga',
            );
        }

        const name =
            typeof parsed.name === 'string' && parsed.name.trim().length > 0
                ? parsed.name.trim()
                : fallbackName.slice(0, 100);

        const sku =
            typeof parsed.sku === 'string' && parsed.sku.trim().length > 0
                ? parsed.sku.trim().toUpperCase()
                : undefined;

        const price =
            typeof parsed.price === 'number' &&
                Number.isFinite(parsed.price) &&
                parsed.price >= 0
                ? Math.round(parsed.price)
                : undefined;

        const stock =
            typeof parsed.stock === 'number' &&
                Number.isInteger(parsed.stock) &&
                parsed.stock >= 0
                ? parsed.stock
                : undefined;

        const minStock =
            typeof parsed.minStock === 'number' &&
                Number.isInteger(parsed.minStock) &&
                parsed.minStock >= 0
                ? parsed.minStock
                : undefined;

        const categoryName =
            typeof parsed.categoryName === 'string' &&
                parsed.categoryName.trim().length > 0
                ? parsed.categoryName.trim()
                : undefined;

        return { name, sku, price, stock, minStock, categoryName };
    }
}