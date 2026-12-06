import { useState } from "react";
import type { RenderItemFormSidebarPanelCtx  } from "datocms-plugin-sdk";
import { Button, Canvas } from 'datocms-react-ui';

type Props = { ctx: RenderItemFormSidebarPanelCtx };

// Collect plain text from the rich-text field's data, whatever its internal shape
function collectText(node: unknown): string {
    if (!node || typeof node !== 'object') return '';
    if (Array.isArray(node)) return node.map(collectText).join(' ');
    const n = node as Record<string, unknown>;
    if (typeof n.text === 'string') return n.text;
    if (n.type === 'span' && typeof n.value === 'string') return n.value;
    return Object.values(n).map(collectText).join(' ');
}

export default function AiSeoPanel({ ctx }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<{ title: string; description: string } | null>(null); 

    async function generateSeo() {
        setLoading(true);
        setError(null);

        try {
            const title = String(ctx.formValues.title ?? '');
            const content = 
            collectText(ctx.formValues.content).replace(/\s+/g, ' ').trim() ||
            String(ctx.formValues.excerpt ?? '');

            if (!title && !content) throw new Error('Add a title or some content first.');

            const response = await fetch(import.meta.env.VITE_SEO_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
            });

            const data = await response.json();
             if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`);

            // Keep the SEO field's other values (like the share image), replace title + description
            const currentSeo = (ctx.formValues.seo as Record<string, unknown> | null) ?? {};
            await ctx.setFieldValue('seo', { ...currentSeo, title: data.title, description: data.description });
            
            setResult(data);
            ctx.notice('SEO title and description added. Review them, then save the record.');
        } catch(e) {
            setError(e instanceof Error ? e.message : 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Canvas ctx={ctx}>
            <p style={{ marginTop: 0 }}>Generate an SEO title and description from this post's content.</p>
            <Button buttonType="primary" fullWidth onClick={generateSeo} disabled={loading}>
                {loading? 'Generating...': 'Generate SEO'}
            </Button>
                {error && <p style={{ color: 'var(--alert-color)' }}>{error}</p>}
                {result && (
                    <p style={{ fontSize: 'var(--font-size-s)' }}>
                        Title: <strong>{result.title.length}/60</strong> characters · Description:{' '}
                        <strong>{result.description.length}/155</strong>
                    </p>
                )}
        </Canvas>
    );
}