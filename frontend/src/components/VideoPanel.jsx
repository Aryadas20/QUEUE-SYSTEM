function VideoPanel({ listing, isLive, canControl, onToggleLive }) {
  return (
    <div className="video-player">
      {isLive && <div className="live-indicator">LIVE</div>}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{listing?.title || 'Live Showcase'}</div>
        <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>{listing?.location || ''}</div>
        {listing?.scheduledTime && (
          <div style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '0.25rem' }}>
            {new Date(listing.scheduledTime).toLocaleString()}
          </div>
        )}
      </div>
      {canControl && (
        <button onClick={onToggleLive} style={{ marginTop: '1rem' }}>
          {isLive ? 'End Stream' : 'Go Live'}
        </button>
      )}
      <div style={{ fontSize: '0.85rem', opacity: 0.6, marginTop: '1rem' }}>
        {isLive ? 'Stream is active' : 'Stream will begin soon'}
      </div>
    </div>
  );
}

export default VideoPanel;

