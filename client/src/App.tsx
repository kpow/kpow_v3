import { lazy, Suspense } from "react";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AdminPage from "@/pages/AdminPage";
import AuthPage from "@/pages/AuthPage";
import ITunezPage from "@/pages/itunez";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Layout } from "@/components/Layout";
import { HelmetProvider } from "react-helmet-async";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Resume from "@/pages/Resume";
import Privacy from "@/pages/Privacy";
import Phashboard from "@/pages/Phashboard";
import Books from "@/pages/Books";
import StarredArticles from "@/pages/StarredArticles";
import PMonk from "@/pages/PMonk";
import Videos from "@/pages/Videos";
import NotFound from "@/pages/not-found";
import Battle from "@/pages/Battle";
import DonutShops from "@/pages/DonutShops";
import LedArt from "@/pages/LedArt";
import Builds from "@/pages/Builds";
import Shows from "@/pages/Shows";
import BuildDetail from "@/pages/BuildDetail";
import Recently from "@/pages/Recently";
import VizSpotGuide from "@/pages/VizSpotGuide";
import VizSpotControls from "@/pages/VizSpotControls";
import VizBot from "@/pages/VizBot";
import VizBotGuide from "@/pages/VizBotGuide";
import VizBotReleases from "@/pages/VizBotReleases";
import VizBotVoice from "@/pages/VizBotVoice";
import VizBotTouch from "@/pages/VizBotTouch";
import VizBotWeb from "@/pages/VizBotWeb";
import VizMac from "@/pages/VizMac";
import VizMacGuide from "@/pages/VizMacGuide";
import EightByEight from "@/pages/EightByEight";
import EightByEightGuide from "@/pages/EightByEightGuide";
import TinyRadar from "@/pages/TinyRadar";
import TinyRadarRound from "@/pages/TinyRadarRound";
import TinyRadarRoundUse from "@/pages/TinyRadarRoundUse";
import TinyRadarRoundHelp from "@/pages/TinyRadarRoundHelp";
import TinyRadarRoundUpdate from "@/pages/TinyRadarRoundUpdate";
import TinyRadarTouch from "@/pages/TinyRadarTouch";
import TinyRadarTouchUse from "@/pages/TinyRadarTouchUse";
import TinyRadarTouchHelp from "@/pages/TinyRadarTouchHelp";
import TinyRadarTouchUpdate from "@/pages/TinyRadarTouchUpdate";
import TinyRadarUpdate from "@/pages/TinyRadarUpdate";
import TinyRadarRedirect from "@/pages/TinyRadarRedirect";
import TinyFun from "@/pages/TinyFun";
import TinyFunUpdate from "@/pages/TinyFunUpdate";
import TinyFun1 from "@/pages/TinyFun1";
import TinyFun2 from "@/pages/TinyFun2";
import TinyFunUpdate1 from "@/pages/TinyFunUpdate1";
import TinyFunUpdate2 from "@/pages/TinyFunUpdate2";
import TinyFunRedirect from "@/pages/TinyFunRedirect";
import TinyFunBuild from "@/pages/TinyFunBuild";
import Glizzy from "@/pages/Glizzy";
import GlizzyBuild from "@/pages/GlizzyBuild";
// the flasher pulls in esptool-js: load it only on /glizzy/install
const GlizzyFlash = lazy(() => import("@/pages/GlizzyFlash"));
import GlizzyHelp from "@/pages/GlizzyHelp";
import GlizzyHow from "@/pages/GlizzyHow";
import GlizzyContact from "@/pages/GlizzyContact";
import VizMacController from "@/pages/VizMacController";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/resume" component={Resume} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/phashboard/:tab?" component={Phashboard} />
        <Route path="/books/page/:page" component={Books} />
        <Route path="/books" component={Books} />
        <Route
          path="/starred-articles/page/:page"
          component={StarredArticles}
        />
        <Route path="/starred-articles" component={StarredArticles} />
        <Route path="/videos/page/:page" component={Videos} />
        <Route path="/videos" component={Videos} />
        <Route path="/pmonk" component={PMonk} />
        <Route path="/battle" component={Battle} />
        <Route path="/donut-tour" component={DonutShops} />
        <Route path="/donut-tour/:city/:state" component={DonutShops} />
        <Route path="/itunez" component={ITunezPage} />
        <Route path="/led" component={LedArt} />
        <Route path="/shows" component={Shows} />
        {/* /builds/recently must precede /builds/:slug — first match wins in wouter */}
        <Route path="/builds/recently" component={Recently} />
        {/* renamed builds: old URLs keep working (the server also 301s these) */}
        <Route path="/builds/vizkeys">{() => <Redirect to="/builds/vizmac" />}</Route>
        <Route path="/builds/:slug" component={BuildDetail} />
        <Route path="/builds" component={Builds} />
        <Route path="/vizspot/guide" component={VizSpotGuide} />
        <Route path="/vizspot/controls" component={VizSpotControls} />
        {/* specific /vizbot/* routes before /vizbot — first match wins in wouter */}
        <Route path="/vizbot/guide" component={VizBotGuide} />
        <Route path="/vizbot/voice" component={VizBotVoice} />
        <Route path="/vizbot/touch" component={VizBotTouch} />
        <Route path="/vizbot/web" component={VizBotWeb} />
        <Route path="/vizbot/releases" component={VizBotReleases} />
        <Route path="/vizbot" component={VizBot} />
        {/* specific /vizmac/* routes before /vizmac, as above */}
        <Route path="/vizmac/guide" component={VizMacGuide} />
        <Route path="/vizmac/controller" component={VizMacController} />
        <Route path="/vizmac" component={VizMac} />
        {/* specific /8x8/* routes before /8x8, as above */}
        <Route path="/8x8/guide" component={EightByEightGuide} />
        <Route path="/8x8" component={EightByEight} />
        {/* specific /tinyradar/* routes before /tinyradar, as above. Plane Radar was its old name. */}
        <Route path="/tinyradar/round/use" component={TinyRadarRoundUse} />
        <Route path="/tinyradar/round/help" component={TinyRadarRoundHelp} />
        <Route path="/tinyradar/round/update" component={TinyRadarRoundUpdate} />
        <Route path="/tinyradar/round" component={TinyRadarRound} />
        <Route path="/tinyradar/touch/use" component={TinyRadarTouchUse} />
        <Route path="/tinyradar/touch/help" component={TinyRadarTouchHelp} />
        <Route path="/tinyradar/touch/update" component={TinyRadarTouchUpdate} />
        <Route path="/tinyradar/touch" component={TinyRadarTouch} />
        <Route path="/tinyradar/update" component={TinyRadarUpdate} />
        {/* the old guide URLs: every one meant the round radar */}
        <Route path="/tinyradar/guide" component={TinyRadarRedirect} />
        <Route path="/tinyradar/use" component={TinyRadarRedirect} />
        <Route path="/tinyradar/help" component={TinyRadarRedirect} />
        <Route path="/tinyradar" component={TinyRadar} />
        <Route path="/plane-radar">{() => <Redirect to="/tinyradar" />}</Route>
        <Route path="/tinyfun/1/update" component={TinyFunUpdate1} />
        <Route path="/tinyfun/2/update" component={TinyFunUpdate2} />
        <Route path="/tinyfun/1" component={TinyFun1} />
        <Route path="/tinyfun/2" component={TinyFun2} />
        {/* the old device URLs, from before the 1.0 / 2.0 names */}
        <Route path="/tinyfun/3/update" component={TinyFunRedirect} />
        <Route path="/tinyfun/5/update" component={TinyFunRedirect} />
        <Route path="/tinyfun/3" component={TinyFunRedirect} />
        <Route path="/tinyfun/5" component={TinyFunRedirect} />
        <Route path="/tinyfun/update" component={TinyFunUpdate} />
        <Route path="/tinyfun/build" component={TinyFunBuild} />
        <Route path="/tinyfun" component={TinyFun} />
        {/* specific /glizzy/* routes before /glizzy, as above */}
        <Route path="/glizzy/build" component={GlizzyBuild} />
        {/* renamed 2026-12-18: old links and QR codes keep working (the server 301s too) */}
        <Route path="/glizzy/flash">{() => <Redirect to={"/glizzy/install" + window.location.search} />}</Route>
        <Route path="/glizzy/install">
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <GlizzyFlash />
          </Suspense>
        </Route>
        <Route path="/glizzy/help" component={GlizzyHelp} />
        <Route path="/glizzy/how" component={GlizzyHow} />
        <Route path="/glizzy/contact" component={GlizzyContact} />
        {/* the try-it sheet: the overview with the toy over it (same component, so it stays mounted) */}
        <Route path="/glizzy/try" component={Glizzy} />
        <Route path="/glizzy" component={Glizzy} />
        <Route path="/auth" component={AuthPage} />
        <ProtectedRoute path="/admin" component={AdminPage} />
        <ProtectedRoute path="/admin/:section" component={AdminPage} />
        <ProtectedRoute path="/admin/shows/:date" component={AdminPage} />

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;