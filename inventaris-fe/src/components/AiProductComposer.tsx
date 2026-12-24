import { useState } from "react";
import { api, type ParsedProductDraft } from "../api";

interface AiProductComposerProps {
    onParsed: (draft: ParsedProductDraft) => void;
}

export function AiProductComposer({ onParsed }: AiProductComposerProps) {
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim().length < 3) return;

        setLoading(true);
        setError(null);
        try {
            const draft = await api.parseProduct(text);
            onParsed(draft);
            setText("");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal memproses dengan AI",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3 mb-6">
            <label className="block font-medium">
                Tambah Produk dari Bahasa Natural (AI)
            </label>
            <textarea
                className="w-full border rounded p-2"
                rows={3}
                placeholder="Contoh: tambah Teh Botol Sosro SKU TB-01 harga 5 ribu stok 20 kategori Minuman"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            {error && (
                <p role="alert" className="text-red-500 text-sm">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded bg-purple-600 text-white disabled:opacity-50"
            >
                {loading ? "Memproses..." : "Buat Draft dengan AI"}
            </button>
        </form>
    );
}