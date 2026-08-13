export function SkeletonLine({ w = '100%', h = 14, radius = 6 }: { w?: string | number; h?: number; radius?: number }) {
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
        backgroundSize: '400% 100%',
        animation: 'shimmer 1.6s ease-in-out infinite',
      }}
    />
  );
}

export function SkeletonCircle({ size = 40 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
        backgroundSize: '400% 100%',
        animation: 'shimmer 1.6s ease-in-out infinite',
        flexShrink: 0,
      }}
    />
  );
}

export function SkeletonRect({ w = '100%', h = 80, radius = 12 }: { w?: string | number; h?: number; radius?: number }) {
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
        backgroundSize: '400% 100%',
        animation: 'shimmer 1.6s ease-in-out infinite',
      }}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <SkeletonLine w="220px" h={22} />
        <div style={{ marginTop: '8px' }}><SkeletonLine w="160px" h={13} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ background: '#0e1119', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <SkeletonRect w={36} h={36} radius={10} />
            <SkeletonLine w="60px" h={28} />
            <SkeletonLine w="80%" h={12} />
          </div>
        ))}
      </div>
      <SkeletonRect h={80} />
      <div style={{ background: '#0e1119', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <SkeletonLine w="160px" h={14} />
        </div>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <SkeletonRect w={38} h={38} radius={10} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <SkeletonLine w="120px" h={13} />
              <SkeletonLine w="180px" h={11} />
            </div>
            <SkeletonLine w="60px" h={11} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SecuritySkeleton() {
  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <SkeletonLine w="200px" h={20} />
        <div style={{ marginTop: '8px' }}><SkeletonLine w="280px" h={13} /></div>
      </div>
      {/* Hero row */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px' }}>
        <div style={{ background: '#0e1119', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '24px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <SkeletonCircle size={120} />
          <SkeletonLine w="80px" h={13} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ background: '#0e1119', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <SkeletonLine w="140px" h={13} />
                <SkeletonLine w="40px" h={13} />
              </div>
              <SkeletonLine h={4} radius={99} />
              <SkeletonLine w="200px" h={11} />
            </div>
          ))}
        </div>
      </div>
      {/* Recommendations */}
      <div style={{ background: '#0e1119', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <SkeletonLine w="180px" h={13} />
        </div>
        <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[0, 1, 2, 3].map(i => (
            <div key={i} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <SkeletonRect w={24} h={24} radius={6} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <SkeletonLine w="160px" h={12} />
                <SkeletonLine w="240px" h={11} />
              </div>
              <SkeletonLine w="72px" h={26} radius={7} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotesSkeleton() {
  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Left panel */}
      <div style={{ width: '272px', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <SkeletonLine h={34} radius={10} />
        <SkeletonLine h={34} radius={8} />
        <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ padding: '13px 12px', display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <SkeletonLine w="140px" h={13} />
              <SkeletonLine w="200px" h={11} />
              <SkeletonLine w="80px" h={10} />
            </div>
          ))}
        </div>
      </div>
      {/* Right panel */}
      <div style={{ flex: 1, padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <SkeletonLine w="220px" h={22} />
        <SkeletonLine w="180px" h={12} />
        <SkeletonRect h={240} radius={12} />
      </div>
    </div>
  );
}

export function VaultSkeleton() {
  return (
    <div style={{ padding: '8px 24px 24px' }}>
      <div style={{ background: '#0e1119', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', marginTop: '8px' }}>
        {[0,1,2,3,4,5].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <SkeletonRect w={40} h={40} radius={10} />
            <div style={{ minWidth: '140px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <SkeletonLine w="100px" h={13} />
              <SkeletonLine w="140px" h={11} />
            </div>
            <div style={{ flex: 1 }}><SkeletonLine w="80px" h={12} /></div>
            <SkeletonLine w="60px" h={11} />
            <SkeletonLine w="80px" h={24} radius={8} />
          </div>
        ))}
      </div>
    </div>
  );
}
