import { Routes, Route, Navigate } from 'react-router-dom';
import Layout        from './components/Layout';
import Dashboard     from './pages/Dashboard';
import Customers     from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Policies      from './pages/Policies';
import PolicyDetail  from './pages/PolicyDetail';
import Claims        from './pages/Claims';
import ClaimDetail   from './pages/ClaimDetail';
import Agents        from './pages/Agents';
import PolicyCatalog from './pages/PolicyCatalog';
import QuoteBuilder  from './pages/QuoteBuilder';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"                element={<Dashboard />} />
        <Route path="/customers"       element={<Customers />} />
        <Route path="/customers/:id"   element={<CustomerDetail />} />
        <Route path="/policies"        element={<Policies />} />
        <Route path="/policies/:id"    element={<PolicyDetail />} />
        <Route path="/claims"          element={<Claims />} />
        <Route path="/claims/:id"      element={<ClaimDetail />} />
        <Route path="/agents"          element={<Agents />} />
        <Route path="/catalog"         element={<PolicyCatalog />} />
        <Route path="/catalog/:id"     element={<QuoteBuilder />} />
        <Route path="*"                element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
