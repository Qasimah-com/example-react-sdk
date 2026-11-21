const ART: Record<string, { emoji: string; from: string; to: string }> = {
  headphones: { emoji: '🎧', from: '#dbeafe', to: '#bfdbfe' },
  watch: { emoji: '⌚', from: '#fce7f3', to: '#fbcfe8' },
  coffee: { emoji: '☕', from: '#fef3c7', to: '#fde68a' },
  backpack: { emoji: '🎒', from: '#dcfce7', to: '#bbf7d0' },
};

export function ProductArt({ image, large = false }: { image: string; large?: boolean }) {
  const art = ART[image] ?? { emoji: '📦', from: '#f1f5f9', to: '#e2e8f0' };
  return (
    <div
      className="product-art"
      style={{
        background: `linear-gradient(135deg, ${art.from}, ${art.to})`,
        fontSize: large ? '120px' : '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        aspectRatio: '4 / 3',
      }}
    >
      {art.emoji}
    </div>
  );
}
