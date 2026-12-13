export function createVisitDetails(includeSource = false) {
  const container = document.createElement('span');
  container.className = 'radar-visit';
  const badge = document.createElement('span');
  const detail = document.createElement('span');
  const note = document.createElement('span');
  container.append(badge, detail, note);

  const link = includeSource ? document.createElement('a') : null;
  const weekly = includeSource ? document.createElement('span') : null;
  if (link) {
    link.textContent = 'Ziyaret saatleri kaynağı';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    container.append(weekly, link);
  }

  return {
    container,
    update(visit) {
      container.hidden = !visit;
      if (!visit) return;
      badge.className = `radar-visit-badge visit-${visit.state}`;
      badge.textContent = visit.label;
      detail.textContent = visit.detail;
      note.hidden = !visit.note;
      note.textContent = visit.note ?? '';
      if (link) {
        weekly.hidden = !visit.weekly;
        weekly.textContent = visit.weekly ?? '';
        link.hidden = !visit.source;
        if (visit.source) link.href = visit.source;
      }
    }
  };
}

export function updateCrowdBadge(badge, crowd) {
  badge.hidden = !crowd;
  if (!crowd) return;
  badge.className = `radar-crowd crowd-${crowd.level}`;
  badge.textContent = `Tahmini doluluk · ${crowd.label} %${crowd.score}`;
}
