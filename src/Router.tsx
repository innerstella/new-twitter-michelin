import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AboutPage from './pages/about';
import GroupPage from './pages/group';
import GroupListPage from './pages/group-list';
import HomePage from './pages/home';
import HotpotPage from './pages/hotpot';
import HotpotDetailPage from './pages/hotpot/detail';
import LogPage from './pages/log';
import NotFoundPage from './pages/not-found';
import PrivacyPage from './pages/privacy';
import RecommendPage from './pages/recommend';
import SmallShopPage from './pages/small-shop';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/recommend" element={<RecommendPage />} />
        <Route path="/group-list" element={<GroupListPage />} />
        <Route path="/group/:name" element={<GroupPage />} />
        <Route path="/log" element={<LogPage />} />
        <Route path="/hotpot" element={<HotpotPage />} />
        <Route path="/hotpot/detail/:id" element={<HotpotDetailPage />} />
        <Route path="/smallshop" element={<SmallShopPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
