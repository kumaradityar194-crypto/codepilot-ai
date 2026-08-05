import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Ask from "./pages/Ask";
import Explain from "./pages/Explain";
import Summary from "./pages/Summary";
import Review from "./pages/Review";
import Tests from "./pages/Tests";
import Index from "./pages/Index";
import HistoryPage from "./pages/History";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/index" element={<Index />} />
      <Route path="/search" element={<Search />} />
      <Route path="/ask" element={<Ask />} />
      <Route path="/explain" element={<Explain />} />
      <Route path="/summary" element={<Summary />} />
      <Route path="/review" element={<Review />} />
      <Route path="/tests" element={<Tests />} />
      <Route path="/history" element={<HistoryPage />} />
    </Routes>
  );
}

export default App;