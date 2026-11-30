import { useReducer } from 'react';
import { DemoShell } from './demo/DemoShell';
import { usePhotoObjectUrls } from './hooks/usePhotoObjectUrls';
import { Dashboard } from './pages/Dashboard';
import { Editor } from './pages/Editor';
import { Installer } from './pages/Installer';
import { Photos } from './pages/Photos';
import { Report } from './pages/Report';
import { Review } from './pages/Review';
import { Settings } from './pages/Settings';
import { Export } from './pages/SiteExport';
import { Social } from './pages/Social';
import { initialState, reduce } from './state';

const views = {
  home: Dashboard, install: Installer, report: Report, photos: Photos, card: Editor,
  review: Review, export: Export, social: Social, settings: Settings,
};

export default function App() {
  const [state, act] = useReducer(reduce, undefined, initialState);
  usePhotoObjectUrls(state.upload, state.orders);
  const Page = views[state.screen];

  return <DemoShell state={state} act={act}>
    <Page key={state.screen === 'review' ? state.productId : state.screen} state={state} act={act} />
  </DemoShell>;
}
