import { useEffect } from 'react';
import routesConfig from './core/routes.json';
import { useTonrelloStore } from './core/store';
import { Shell } from './components/Shell';
import { ZenVeil } from './components/ZenVeil';
import type { RouteEntry } from './components/RouteKnowledge';
import { StudioView } from './views/StudioView';
import { FocusView } from './views/FocusView';
import { CalmView } from './views/CalmView';

export function App() {
  const currentPath = useTonrelloStore((s) => s.currentPath);
  const syncRouteFromLocation = useTonrelloStore((s) => s.syncRouteFromLocation);

  useEffect(() => {
    const onPop = () => syncRouteFromLocation();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncRouteFromLocation]);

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
