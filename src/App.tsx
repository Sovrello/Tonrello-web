import { useEffect } from 'react';
import routesConfig from './core/routes.json';
import { useTonrelloStore } from './core/store';
import { Shell } from './components/Shell';
import { ZenVeil } from './components/ZenVeil';
import type { RouteEntry } from './components/RouteKnowledge';
import { StudioView } from './views/StudioView';
import { FocusView } from './views/FocusView';
import { CalmView } from './views/CalmView';

function resolveMood(sceneId: string, path: string): 'sanctuary' | 'focus' | 'warm' | 'sleep' {
  if (sceneId === 'sleep-descent' || sceneId === 'nsdr-rest' || path.includes('sleep') || path.includes('nsdr')) {
    return 'sleep';
  }
  if (sceneId === 'speech-shield' || sceneId === 'brown-noise' || path === '/speech-masking' || path === '/brown-noise') {
    return 'warm';
  }
  if (sceneId === 'deep-focus' || sceneId === 'gamma-40' || path.startsWith('/focus')) {
    return 'focus';
  }
  return 'sanctuary';
}

export function App() {
  const currentPath = useTonrelloStore((s) => s.currentPath);
  const activeSceneId = useTonrelloStore((s) => s.activeSceneId);
  const syncRouteFromLocation = useTonrelloStore((s) => s.syncRouteFromLocation);

  useEffect(() => {
    const onPop = () => syncRouteFromLocation();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncRouteFromLocation]);

  useEffect(() => {
    document.documentElement.setAttribute('data-mood', resolveMood(activeSceneId, currentPath));
  }, [activeSceneId, currentPath]);

  const route = (routesConfig.routes.find((r) => r.path === currentPath) ??
    routesConfig.routes[0]) as RouteEntry;

  return (
    <Shell>
      {route.view === 'focus' ? (
        <FocusView route={route} />
      ) : route.view === 'calm' ? (
        <CalmView route={route} />
      ) : (
        <StudioView route={route} />
      )}
      <ZenVeil />
    </Shell>
  );
}

export default App;
